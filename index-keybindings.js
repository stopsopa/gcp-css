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
 *
 * Hand written, not generated: edit it directly. Not part of gcp-css.
 * Skills: keys-opus56 (keys/keys.js), popover-vanilla-tooltip (popover/popover.js, popover/popover.css).
 */

import { activate, formatShortcut } from "./keys/keys.js";

function tooltipOf(el) {
  const id =
    el.getAttribute("interestfor") ?? el.closest(".keybinding-wrap[popovertarget]")?.getAttribute("popovertarget");
  return id ? document.getElementById(id) : null;
}

activate({
  onCreated(el) {
    const tooltip = tooltipOf(el);
    if (tooltip) tooltip.textContent = formatShortcut(el);
  },
});
