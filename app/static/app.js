import { createCard, element, redrawCharts, timeView } from "./charts.js";
import { number } from "./format.js";

const $ = (id) => document.getElementById(id);

const BUCKET_SUBTITLES = {
  day: "Per day",
  week: "Daily average, by week",
  month: "Daily average, by month",
};

const cards = {};
let status;
let period; // { start, end, days, preset }
let latestRefresh = 0;

async function api(path, options) {
  const response = await fetch(`api/${path}`, options);
  if (!response.ok) {
    const { detail } = await response.json().catch(() => ({}));
    throw new Error(typeof detail === "string" ? detail : `Request failed (${response.status})`);
  }
  return response.json();
}

// Filters

const addDays = (day, days) =>
  new Date(Date.parse(`${day}T00:00:00Z`) + days * 86_400_000).toISOString().slice(0, 10);
const countDays = (start, end) => (Date.parse(end) - Date.parse(start)) / 86_400_000 + 1;

function setPeriod(start, end, preset) {
  period = { start, end, days: countDays(start, end), preset };
  $("start").value = start;
  $("end").value = end;
  document
    .querySelectorAll("[data-days]")
    .forEach((button) => button.setAttribute("aria-pressed", button.dataset.days === preset));
}

function applyPreset(preset) {
  const end = status.last_day;
  setPeriod(preset === "all" ? status.first_day : addDays(end, 1 - Number(preset)), end, preset);
}

function getBucket() {
  if (period.days <= 92) return "day";
  return period.days <= 731 ? "week" : "month";
}

function query(parameters = {}) {
  const { start, end } = period;
  return new URLSearchParams({ start, end, bucket: getBucket(), ...parameters });
}

// Rendering

function tile(container, title, value, note = "") {
  const node = element("div", "tile");
  node.append(
    element("div", "label", title),
    element("div", "value", value),
    element("div", "note", note),
  );
  container.append(node);
}

function comparison(current, previous) {
  const isCovered = addDays(period.start, -period.days) >= status.first_day;
  if (!isCovered || !previous) return "";
  const change = Math.round((current / previous - 1) * 100);
  const arrow = change === 0 ? "" : change > 0 ? "▲ " : "▼ ";
  const days = period.days === 1 ? "day" : `${period.days} days`;
  return `${arrow}${number(Math.abs(change))}% vs previous ${days}`;
}

// EXAMPLE: one render function per section.
function renderOverview({ points, summary, previous }) {
  const tiles = $("overview-tiles");
  tiles.replaceChildren();
  tile(tiles, "Total", number(summary.total), comparison(summary.total, previous.total));
  tile(tiles, "Per day", number(summary.average, 1), comparison(summary.average, previous.average));
  tile(tiles, "Days with data", number(summary.days));

  cards.value.update(
    BUCKET_SUBTITLES[getBucket()],
    timeView(
      points.map(({ day }) => day),
      getBucket(),
      [
        {
          label: "Value",
          color: "--series-1",
          values: points.map(({ value }) => value),
          format: (value) => number(value, 1),
        },
      ],
    ),
  );
}

// Loading

/** Load data and render it, unless the filters have changed in the meantime. */
async function update(load, render) {
  const id = ++latestRefresh;
  $("content").classList.add("loading");
  try {
    const result = await load();
    if (id !== latestRefresh) return;
    render(result);
    showMessage("");
  } catch (error) {
    if (id === latestRefresh) showMessage(`Could not load the data. ${error.message}`);
  } finally {
    if (id === latestRefresh) $("content").classList.remove("loading");
  }
}

// EXAMPLE: load every section together, with Promise.all when there are several.
const refresh = () => update(() => api(`overview?${query()}`), renderOverview);

function showMessage(text) {
  $("message").textContent = text;
  $("message").hidden = !text;
}

function createCards() {
  if (cards.value) return;
  cards.value = createCard($("overview-cards"), "Value", { wide: true });
}

async function loadData() {
  if (!status.first_day) {
    showMessage("There is no data yet. Copy the files to the data folder, then select Import.");
    return;
  }
  $("content").hidden = false;
  createCards();
  applyPreset("all");
  await refresh();
}

// Import

function renderStatus() {
  const {
    file_count: fileCount,
    files_modified_at: modifiedAt,
    last_run: run,
    imported_at: importedAt,
  } = status;
  const running = run?.status === "running";
  let text;
  if (running) {
    text = `${run.message ?? "Starting"}: ${run.progress}%, ${number(run.row_count)} rows`;
  } else if (run?.status === "failed") {
    text = `The last import failed. ${run.message}`;
  } else if (!fileCount) {
    text = "Copy the files to the data folder to import them";
  } else if (!importedAt) {
    text = fileCount === 1 ? "1 file is ready to import" : `${fileCount} files are ready to import`;
  } else if (Date.parse(modifiedAt) > Date.parse(importedAt)) {
    text = "Newer files are ready to import";
  } else {
    text = `Last import: ${new Date(importedAt).toLocaleString("en", { dateStyle: "medium", timeStyle: "short" })}`;
  }
  $("import-status").textContent = text;
  $("import-button").disabled = running || !fileCount;
}

async function loadStatus() {
  status = await api("status");
  renderStatus();
}

async function followImport() {
  while (status.last_run?.status === "running") {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await loadStatus().catch(() => {}); // keep trying through a brief interruption
  }
  if (status.last_run?.status === "done") await loadData();
}

$("import-button").addEventListener("click", async () => {
  $("import-button").disabled = true;
  try {
    await api("import", { method: "POST" });
    await loadStatus();
    await followImport();
  } catch (error) {
    $("import-status").textContent = error.message;
    $("import-button").disabled = false;
  }
});

// Theme

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  $("theme-button").textContent = theme === "dark" ? "Light mode" : "Dark mode";
}

setTheme(document.documentElement.dataset.theme);

$("theme-button").addEventListener("click", () => {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  localStorage.setItem("theme", theme);
  setTheme(theme);
  redrawCharts();
});

// Controls

document.querySelectorAll("[data-days]").forEach((button) =>
  button.addEventListener("click", () => {
    if (!period) return;
    applyPreset(button.dataset.days);
    refresh();
  }),
);

$("filters").addEventListener("submit", (event) => event.preventDefault());

for (const id of ["start", "end"]) {
  $(id).addEventListener("change", () => {
    const [start, end] = [$("start").value, $("end").value];
    if (!period || !start || !end || start > end) return;
    setPeriod(start, end);
    refresh();
  });
}

try {
  await loadStatus();
  await loadData();
  if (status.last_run?.status === "running") await followImport();
} catch (error) {
  showMessage(`Could not load the dashboard. ${error.message}`);
}
