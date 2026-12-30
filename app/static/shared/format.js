const dateFormat = new Intl.DateTimeFormat("en", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

/** Every date is shown like this: "Dec 5, 2026". */
export const fullDate = (day) => dateFormat.format(new Date(`${day}T00:00:00Z`));

/** Whether a text is a date that exists, such as "2026-12-05", and not "2026-02-30" */
export function isDay(text) {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === text;
}

/** Today's date on the device, such as "2026-12-05". It can differ from the one on the server. */
export function today() {
  const now = new Date();
  return new Date(now - now.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

/** Another day, some days later, or before with a negative number */
export function addDays(day, days) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export const number = (value, digits = 0) =>
  value == null ? "–" : value.toLocaleString("en", { maximumFractionDigits: digits });

/** Text to compare, without uppercase, accents or apostrophes. */
export const plain = (text) => text.normalize("NFD").replace(/[\p{M}'’]/gu, "").toLowerCase();

/** Whether a text has every word of a search */
export const matches = (search, text) =>
  plain(search)
    .split(/\s+/)
    .every((word) => plain(text).includes(word));
