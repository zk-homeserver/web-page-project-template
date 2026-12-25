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

async function api(path) {
  const response = await fetch(`api/${path}`);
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
  cards.value = createCard($("overview-cards"), "Value", { wide: true });
}

async function loadPage() {
  status = await api("status");
  if (!status.first_day) {
    showMessage("There is no data yet.");
    return;
  }
  $("content").hidden = false;
  createCards();
  applyPreset("all");
  await refresh();
}

// The colors in the charts do not follow the device's light or dark mode by themselves.
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", redrawCharts);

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
  await loadPage();
} catch (error) {
  showMessage(`Could not load the dashboard. ${error.message}`);
}
