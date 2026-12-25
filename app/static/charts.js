import { axisDate, bucketDate } from "./format.js";

const compact = new Intl.NumberFormat("en", { notation: "compact" });
const cards = [];

/** Resolve a CSS color variable for the current light or dark mode. */
function color(name) {
  const probe = document.createElement("i");
  probe.style.color = `var(${name})`;
  document.body.append(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

export function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content != null) node.append(content); // text is never read as HTML
  return node;
}

export function table(headers, rows) {
  const node = element("table");
  const head = node.createTHead().insertRow();
  headers.forEach((header) => head.append(element("th", "", header)));
  const body = node.createTBody();
  for (const values of rows) {
    const row = body.insertRow();
    values.forEach((value) => row.append(element("td", "", value)));
  }
  return node;
}

/**
 * A chart with a table view.
 *
 * It shows a view, such as the one `timeView` makes: { isEmpty, option(width), table() }.
 */
export function createCard(container, title, { wide = false } = {}) {
  const card = element("article", wide ? "card wide" : "card");
  const header = element("div", "card-header");
  const heading = element("div");
  const subtitle = element("p", "subtitle");
  const toggle = element("button", "", "Table");
  const chartNode = element("div", "chart");
  const tableNode = element("div", "table");
  const empty = element("p", "empty", "Nothing to show in this period");
  toggle.type = "button";
  heading.append(element("h3", "", title), subtitle);
  header.append(heading, toggle);
  card.append(header, chartNode, tableNode, empty);
  container.append(card);

  const chart = echarts.init(chartNode);
  new ResizeObserver(() => chartNode.clientWidth && chart.resize()).observe(chartNode);

  let view;
  let showTable = false;

  function draw() {
    if (!view) return;
    empty.hidden = !view.isEmpty;
    toggle.hidden = view.isEmpty;
    chartNode.hidden = view.isEmpty || showTable;
    tableNode.hidden = view.isEmpty || !showTable;
    if (view.isEmpty) return;
    if (showTable) {
      tableNode.replaceChildren(view.table());
    } else {
      chart.resize();
      const description = `Chart: ${title}. ${subtitle.textContent}. Select Table to read the values.`;
      const aria = { enabled: true, label: { description } };
      chart.setOption({ ...view.option(chart.getWidth()), aria }, true);
    }
  }

  toggle.addEventListener("click", () => {
    showTable = !showTable;
    toggle.textContent = showTable ? "Chart" : "Table";
    draw();
  });

  const result = {
    draw,
    update(newSubtitle, newView) {
      subtitle.textContent = newSubtitle;
      view = newView;
      draw();
    },
  };
  cards.push(result);
  return result;
}

/** Draw every chart again, for example with the colors of the other mode. */
export const redrawCharts = () => cards.forEach((card) => card.draw());

function baseOption() {
  return {
    animationDuration: 300,
    textStyle: { fontFamily: getComputedStyle(document.body).fontFamily },
  };
}

function tooltipOption(options) {
  return {
    confine: true,
    backgroundColor: color("--surface"),
    borderColor: color("--axis"),
    textStyle: { color: color("--text"), fontSize: 13 },
    ...options,
  };
}

/** Tooltip content: a title, then rows of { value, label, color }. */
function tooltip(title, rows) {
  const node = element("div");
  node.append(element("div", "note", title));
  for (const { value, label, color: name } of rows) {
    const row = element("div", "tooltip-row");
    if (name) {
      const key = element("i");
      key.style.background = `var(${name})`;
      row.append(key);
    }
    row.append(element("strong", "", value), element("span", "note", label));
    node.append(row);
  }
  return node;
}

/** Stacked bars over time. Each column is { label, values, format, color }. */
export function timeView(days, bucket, columns) {
  return {
    isEmpty: !columns.some(({ values }) => values.some((value) => value)),

    table() {
      const rows = days.map((day, index) => [
        bucketDate(day, bucket),
        ...columns.map(({ values, format }) => format(values[index])),
      ]);
      return table(["Date", ...columns.map(({ label }) => label)], rows.reverse());
    },

    option(width) {
      const ink = color("--text-secondary");
      const hasLegend = columns.length > 1;
      const barSpace = width / days.length;
      // The gap between stacked segments would hide very thin bars.
      const segmentGap = hasLegend && barSpace > 8 ? 1 : 0;
      return {
        ...baseOption(),
        grid: { left: 0, right: 8, top: hasLegend ? 36 : 12, bottom: 0, containLabel: true },
        legend: {
          show: hasLegend,
          left: 0,
          top: 0,
          itemWidth: 14,
          itemHeight: 8,
          textStyle: { color: ink },
        },
        xAxis: {
          type: "category",
          data: days,
          axisTick: { show: false },
          axisLine: { lineStyle: { color: color("--axis") } },
          axisLabel: {
            color: ink,
            hideOverlap: true,
            // Centered below a narrow bar, the last label would not fit.
            alignMaxLabel: barSpace < 60 ? "right" : undefined,
            formatter: (day) => axisDate(day, bucket),
          },
        },
        yAxis: {
          type: "value",
          splitNumber: 4,
          splitLine: { lineStyle: { color: color("--grid") } },
          axisLabel: {
            color: ink,
            formatter: (value) =>
              value >= 10000 ? compact.format(value) : value.toLocaleString("en"),
          },
        },
        tooltip: tooltipOption({
          trigger: "axis",
          axisPointer: { type: "shadow" },
          formatter: ([{ dataIndex }]) =>
            tooltip(
              bucketDate(days[dataIndex], bucket),
              columns.map(({ label, values, format, color: name }) => ({
                value: format(values[dataIndex]),
                label,
                color: name,
              })),
            ),
        }),
        series: columns.map(({ label, values, color: name }) => ({
          name: label,
          type: "bar",
          stack: "total",
          data: values,
          barMaxWidth: 24,
          barCategoryGap: "25%",
          // A border in the surface color leaves a gap between the segments.
          itemStyle: {
            color: color(name),
            borderColor: color("--surface"),
            borderWidth: segmentGap,
            borderRadius: hasLegend ? 2 * segmentGap : [4, 4, 0, 0],
          },
        })),
      };
    },
  };
}
