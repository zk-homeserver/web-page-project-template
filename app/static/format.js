const dateFormat = (options) => {
  const format = new Intl.DateTimeFormat("en", { ...options, timeZone: "UTC" });
  return (day) => format.format(new Date(`${day}T00:00:00Z`));
};

export const fullDate = dateFormat({ day: "numeric", month: "short", year: "numeric" });
const shortDate = dateFormat({ day: "numeric", month: "short" });
const monthDate = dateFormat({ month: "short", year: "numeric" });

/** Axis label for a bucket, such as "Dec 5" or "Dec 2026". */
export const axisDate = (day, bucket) => (bucket === "month" ? monthDate(day) : shortDate(day));

/** Full name of a bucket, for tooltips and tables. */
export function bucketDate(day, bucket) {
  if (bucket === "month") return monthDate(day);
  return bucket === "week" ? `Week of ${fullDate(day)}` : fullDate(day);
}

export const number = (value, digits = 0) =>
  value == null ? "–" : value.toLocaleString("en", { maximumFractionDigits: digits });
