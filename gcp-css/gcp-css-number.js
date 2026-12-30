/*
  gcp-css-number.js: drag left / right on a number input to change its value (like in Photoshop).

  Optional companion of gcp-css.css (which stays a css only library): css can show the ew-resize cursor,
  but changing the value needs javascript. ES module without exports, loading it once is the whole setup:

    <script type="module" src="gcp-css/gcp-css-number.js"></script>
    <input type="number" data-gcp-number min="0" max="100" step="5" />

  How it works
    1. All listeners are on document (event delegation): inputs added to the page later work too,
       and removing the attribute turns the feature off. Nothing to init or destroy.
    2. Press + move by THRESHOLD pixels starts the drag. A press without a move stays a regular click:
       focus, caret, typing and arrows of the input work as always.
    3. 1 pixel = 1 step of the input, with Shift 10 steps. min, max and step are respected.
       data-gcp-number-pixels="5" on the input: 1 step every 5 pixels (slower, easier to hit the exact value).
    4. Events are the same as when a user types: "input" on every change of the value,
       one "change" at the end of the drag (only when the value is different than at the start).

  Mouse only: on touch screens the same gesture scrolls the page.
  Works without gcp-css.css too, only the cursor is missing then.
*/

const SELECTOR = 'input[type="number"][data-gcp-number]';

// pixels, a hand shaking during a click must not change the value
const THRESHOLD = 3;

const SHIFT_MULTIPLIER = 10;

// { input, pointerId, x, startValue, dragging } from the press to the release, null otherwise
let press = null;

// how many pixels of the move make one step, missing or wrong value = 1
function pixelsPerStep(input) {
  const pixels = Number(input.getAttribute("data-gcp-number-pixels"));

  return pixels > 0 && Number.isFinite(pixels) ? pixels : 1;
}

function moveBySteps(input, steps) {
  if (input.step.toLowerCase() === "any") {
    // stepUp() throws for step="any"
    const min = input.min === "" ? -Infinity : Number(input.min);
    const max = input.max === "" ? Infinity : Number(input.max);
    const current = input.value === "" ? 0 : input.valueAsNumber;
    const next = Math.max(min, Math.min(max, current + steps));

    // toPrecision: 0.1 + 1 + 1... without the floating point noise
    // valueAsNumber, not value: React overrides the setter of value and would ignore the "input" event
    input.valueAsNumber = Number(next.toPrecision(12));
    return;
  }

  // the browser takes care of min, max, the base of the step and decimals
  input.stepUp(steps);
}

function finish() {
  if (!press) {
    return;
  }

  const { input, dragging, startValue } = press;
  press = null;

  if (dragging && input.value !== startValue) {
    input.dispatchEvent(new Event("change", { bubbles: true }));
  }
}

document.addEventListener("pointerdown", (event) => {
  // a press left without its release (for example released outside of the window)
  finish();

  const input = event.target;

  if (event.pointerType !== "mouse" || event.button !== 0 || !(input instanceof HTMLInputElement)) {
    return;
  }

  if (!input.matches(SELECTOR) || input.matches(":disabled") || input.readOnly) {
    return;
  }

  press = {
    input,
    pointerId: event.pointerId,
    x: event.clientX,
    startValue: input.value,
    dragging: false,
  };
});

document.addEventListener("pointermove", (event) => {
  if (!press || event.pointerId !== press.pointerId) {
    return;
  }

  if ((event.buttons & 1) === 0) {
    finish();
    return;
  }

  const { input } = press;
  const distance = event.clientX - press.x;

  if (!press.dragging) {
    if (Math.abs(distance) < THRESHOLD) {
      return;
    }

    press.dragging = true;
    press.x = event.clientX;
    // the drag continues, and the cursor stays ew-resize, also outside of the input
    input.setPointerCapture(event.pointerId);
    return;
  }

  const pixels = pixelsPerStep(input);
  const steps = Math.trunc(distance / pixels);

  if (steps === 0) {
    return;
  }

  // only pixels of whole steps are used up, the rest waits for the next move
  press.x += steps * pixels;

  const before = input.value;

  moveBySteps(input, steps * (event.shiftKey ? SHIFT_MULTIPLIER : 1));

  if (input.value !== before) {
    input.dispatchEvent(new Event("input", { bubbles: true }));
  }
});

document.addEventListener("pointerup", finish);
document.addEventListener("pointercancel", finish);

// value changed by the browser before the drag started = the press is on the native up / down arrows: leave it to them
document.addEventListener("input", (event) => {
  if (press && !press.dragging && event.target === press.input) {
    press = null;
  }
});

// moving with the button pressed would select the text of the input
document.addEventListener(
  "mousemove",
  (event) => {
    if (press) {
      event.preventDefault();
    }
  },
  { passive: false },
);

// a press on already selected text would start the native drag and drop of that text
document.addEventListener("dragstart", (event) => {
  if (press) {
    event.preventDefault();
  }
});
