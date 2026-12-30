const START = 8; // pixels until it is a swipe, and not a tap
const FAR = 0.5; // the part of the row that has to be swiped to ask without a tap on the button

let opened = null; // the row that shows its button, as { row, close }

// A tap anywhere else closes it.
document.addEventListener("pointerdown", ({ target }) => {
  if (opened && !opened.row.contains(target)) opened.close();
});

/**
 * Swipe a row to the left to uncover its delete button, or further to ask at once. The row has two
 * children: its content, and the button, which is next to it, out of sight, and moves with it. The
 * keyboard can also reach it. `onRemove` is called after a yes. If it returns false, the row goes back
 * to its place.
 *
 * To be smooth on a phone, a move only changes `translate`, which needs no layout and no painting. So
 * nothing is measured while it moves, and no size changes.
 */
export function makeSwipeable(row, question, onRemove) {
  const [front, button] = row.children;
  let start = null; // where the pointer went down, and where the row was
  let isSwiping = false;
  let position = 0;
  let width = Infinity; // of the row, from when the swipe starts
  let ignoresClick = false;
  row.classList.add("swipe");

  const isFar = () => -position > width * FAR;

  function move(x) {
    position = Math.min(x, 0);
    for (const part of [front, button]) part.style.translate = `${position}px`;
    row.classList.toggle("far", isFar());
  }

  function close() {
    move(0);
    if (opened?.row === row) opened = null;
  }

  function open() {
    if (opened?.row !== row) opened?.close();
    opened = { row, close };
    move(-button.offsetWidth);
  }

  async function ask() {
    if (confirm(question)) {
      if (opened?.row === row) opened = null;
      if ((await onRemove()) !== false) return;
    }
    button.blur(); // or else it gets the focus again after the question, which opens the row
    close();
  }

  function stop() {
    start = null;
    isSwiping = false;
    row.classList.remove("swiping");
  }

  front.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button) return;
    ignoresClick = position < 0; // a tap on an open row only closes it
    start = { x: event.clientX, y: event.clientY, position };
  });

  front.addEventListener("pointermove", (event) => {
    if (!start) return;
    const x = event.clientX - start.x;
    const y = event.clientY - start.y;
    if (!isSwiping) {
      if (Math.hypot(x, y) < START) return;
      if (Math.abs(y) > Math.abs(x)) return stop();
      isSwiping = true;
      ignoresClick = true;
      width = row.offsetWidth;
      start.x += Math.sign(x) * START; // or else the row jumps when it starts
      row.classList.add("swiping");
      front.setPointerCapture(event.pointerId);
    }
    move(start.position + event.clientX - start.x);
  });

  front.addEventListener("pointerup", () => {
    if (!start) return;
    const wasSwiping = isSwiping;
    stop();
    if (wasSwiping && isFar()) ask();
    else if (wasSwiping && -position > button.offsetWidth / 2) open();
    else close();
  });

  // The browser took the gesture, for example to scroll.
  front.addEventListener("pointercancel", () => {
    stop();
    close();
  });

  // The row can have buttons, such as the one that opens an item. A swipe does not tap them.
  front.addEventListener(
    "click",
    (event) => {
      if (!ignoresClick || !event.detail) return; // the keyboard sends 0
      event.stopPropagation();
      event.preventDefault();
    },
    true,
  );

  button.addEventListener("click", ask);
  button.addEventListener("focus", open);
  button.addEventListener("blur", close);
}
