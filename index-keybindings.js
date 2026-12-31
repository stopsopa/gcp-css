/**
 * Keyboard shortcuts of the demo page index.html, shown in a tooltip on hover.
 *
 * Why this file exists:
 *   an experiment. A button can point to only one popover with popovertarget, and often it is already taken
 *   (menu, popconfirm...). So the tooltip with the shortcut is bound to a <span> around the button:
 *
 *     <span class="keybinding-wrap" popovertarget="tip-x" popovertargetaction="hide" data-popover-hover>
 *       <button data-keybinding="alt+l">Submit</button>
 *     </span>
 *     <span id="tip-x" popover="hint" data-popover class="bottomright keybinding-tip"></span>
 *
 *   popovertargetaction="hide": the click (also the one made by the shortcut) goes up to the span, without it
 *   popover.js would toggle the tooltip on every click.
 *
 *   Exception: a button directly in .button-group can't be wrapped, gcp-css styles only direct children of the group.
 *   There the button itself has interestfor="tip-x", which is independent of popovertarget.
 *
 * What it does:
 *   1. activate() binds every [data-keybinding] of the page: the shortcut clicks the element
 *   2. writes the shortcut (in the convention of the platform) into the tooltip of the element
 *   3. adds the class "has-keybinding" to the element: a shadow shows which buttons of the demo have a shortcut
 *   4. every click of the element (mouse or shortcut) shows a toast, otherwise most of them would do nothing visible
 *
 * Hand written, not generated: edit it directly. Not part of gcp-css.
 * Skills: keys-opus56 (keys/keys.js), popover-vanilla-tooltip (popover/popover.js, popover/popover.css),
 *   popover-vanilla-toast (popover/toast.js, popover/toast.css).
 */

import { activate, formatShortcut } from "./keys/keys.js";
import { show } from "./popover/toast.js";

function tooltipOf(el) {
  const id =
    el.getAttribute("interestfor") ?? el.closest(".keybinding-wrap[popovertarget]")?.getAttribute("popovertarget");
  return id ? document.getElementById(id) : null;
}

function labelOf(el) {
  return el.getAttribute("aria-label") || (el instanceof HTMLInputElement ? el.value : el.textContent.trim());
}

function onClick(event) {
  const el = event.currentTarget;
  // href="#" would scroll the page to the top
  if (el.matches('a[href="#"]')) event.preventDefault();
  show({ message: `${labelOf(el)}: clicked (${formatShortcut(el)})`, intent: "success" });
}

// a valid form would reload the page and the toast would be gone. Native validation still works: it runs before "submit"
document.querySelector(".layout-right form").addEventListener("submit", (event) => event.preventDefault());

activate({
  onCreated(el) {
    const tooltip = tooltipOf(el);
    if (tooltip) tooltip.textContent = formatShortcut(el);
    el.classList.add("has-keybinding");
    el.addEventListener("click", onClick);
  },
  onRemoved(el) {
    el.classList.remove("has-keybinding");
    el.removeEventListener("click", onClick);
  },
});
