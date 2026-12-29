import { dateInput, element, iconButton } from "./dom.js";
import { addDays, fullDate, isDay, today } from "./format.js";

/** The address of a page with a day, such as "#entries/2026-12-05". Today has no date. */
export const dayAddress = (name, day) => (day === today() ? `#${name}` : `#${name}/${day}`);

/** The day of an address, from what it has after the name of the page, or today if it has none. */
export const addressDay = (value) => (isDay(value) ? value : today());

/**
 * The row of the day: the previous one, the date and the next one. If its page loads again for each
 * day, use `hasDay` of pages.js, which has one that stays, or else a date that is being typed would
 * be lost.
 *
 * `onMove` receives the day of an arrow, and `onType` the one of the field. A browser sends a day for
 * each digit that leaves a valid date, so all of them have to be a single step of the back button. It
 * also returns the `input`, and `setDay` to change the day from outside.
 */
export function createDayRow(onMove, onType) {
  let day = today();
  const text = (value) => (value === today() ? `Today, ${fullDate(value)}` : fullDate(value));
  const changeDay = (value) => {
    day = value;
    onType(value);
  };
  const date = dateInput("Day", day, changeDay, text);

  function setDay(value) {
    day = value;
    date.setDay(value);
  }

  function move(days) {
    setDay(addDays(day, days)); // a second tap can come before the page of the first one
    onMove(day);
  }

  const node = element(
    "div",
    "day",
    iconButton("arrow_drop_down", "Previous day", () => move(-1), "previous"),
    date.node,
    iconButton("arrow_drop_down", "Next day", () => move(1), "next"),
  );
  return { node, input: date.input, setDay };
}
