const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Every date is shown like this: "Dec 5, 2026". */
export const fullDate = (day) => dateFormat.format(new Date(`${day}T00:00:00Z`));

/** Today's date on the device, such as "2026-12-05". It can differ from the one on the server. */
export function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

export const number = (value, digits = 0) =>
  value == null ? "–" : value.toLocaleString("en", { maximumFractionDigits: digits });
