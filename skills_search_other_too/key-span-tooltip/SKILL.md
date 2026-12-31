---
name: key-span-tooltip
description: key-span-tooltip
license: GPL-2.0-only
metadata:
  author: stopsopa
  version: "1.0.0"
  website: https://github.com/stopsopa/stopsopa.github.io
  created: "2026-12-31 09:12:09"
---

# Show the shortcut of a button on hover

Sits in the middle between `keys-opus56` and one of `popover-vanilla-toggletip` or `popover-react-toggletip`. Its only
job: show the user, on mouse hover, what keybinding is on the given button. Read those skills for the setup. Hover on
a `<span>` needs also `popover.js`, it comes with `popover-vanilla-tooltip` / `popover-react-tooltip`.

**Why the span**: a button can point to only one popover. The shortcut is bound to a `<span>` around it, so the button
can still have its own tooltip or menu.

## Vanilla


```html
<span class="keybinding-wrap" popovertarget="tip-save" popovertargetaction="hide" data-popover-hover>
  <button type="button" data-keybinding="alt+s">Save</button>
</span>
<span id="tip-save" popover="hint" data-popover class="bottomright keybinding-tip"></span>

```

And then we have to somewhere in the code once

```html
<style>
  /* as big as the button, otherwise the tooltip covers it */
  .keybinding-wrap {
    display: inline-flex;
  }
</style>

<script type="module">
  import { activate, formatShortcut } from "./keys/keys.js";

  activate({
    onCreated(el) {
      const id = el.closest(".keybinding-wrap")?.getAttribute("popovertarget");
      if (id) document.getElementById(id).textContent = formatShortcut(el);
    },
  });
</script>
```

`popovertargetaction="hide"` has to stay: without it every click of the button toggles the tooltip.

## React

```tsx
export function KeybindingTip({ shortcut, position = "bottomright", children }) {
  const id = useId();

  return (
    <>
      <span className="keybinding-wrap" popoverTarget={id} popoverTargetAction="hide" data-popover-hover>
        {children}
      </span>
      <span id={id} popover="hint" data-popover className={`${position} keybinding-tip`}>
        {formatShortcutValue(shortcut, detectPlatform())}
      </span>
    </>
  );
}

<KeybindingTip shortcut="alt+s">
  <button type="button" data-keybinding="alt+s" onClick={save}>
    Save
  </button>
</KeybindingTip>;
```

## Another position

Default is `bottomright`. Change the class when it covers something or the user asks for another place:

```html
<span id="tip-save" popover="hint" data-popover class="top keybinding-tip"></span>
```

## Button with its own tooltip

`popover="manual"` on the shortcut, because two hints close each other, and a different side:

```html
<span class="keybinding-wrap" popovertarget="tip-save" popovertargetaction="hide" data-popover-hover>
  <button type="button" interestfor="tip-info" data-keybinding="alt+s">Save</button>
</span>
<span id="tip-save" popover="manual" data-popover class="bottomright keybinding-tip"></span>
<span id="tip-info" popover="hint" data-popover class="top tooltip">Saves the project</span>
```

## Button in a group

css like `.group > button` (gcp-css: `.button-group`, `.input-group`) breaks with a span in between. No span there,
`interestfor` on the button, and `onCreated` takes the id from it:

```html
<div class="button-group">
  <button type="button" interestfor="tip-week" data-keybinding="alt+o">Week</button>
</div>
<span id="tip-week" popover="hint" data-popover class="bottomright keybinding-tip"></span>
```
