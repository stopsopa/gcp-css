---
name: key-span-tooltip-react
description: key-span-tooltip-react
license: GPL-2.0-only
metadata:
  author: stopsopa
  version: "1.0.0"
  website: https://github.com/stopsopa/stopsopa.github.io
  created: "2026-12-31 09:27:20"
---

# Show the shortcut of a button on hover (React)

Sits in the middle between `keys-opus56` and `popover-react-toggletip`. Its only job: show the user, on mouse hover, what
keybinding is on the given button. Read those skills for the setup. Hover on a `<span>` needs also `popover.js`, it
comes with `popover-react-tooltip`.

**Why the span**: a button can point to only one popover. The shortcut is bound to a `<span>` around it, so the button
can still have its own tooltip or menu.

## Example

```tsx
import { useId, type ReactNode } from "react";

import { detectPlatform, formatShortcutValue } from "./keys/keys.ts";
import "./KeybindingTip.css";

type Props = {
  shortcut: string; // the same value as data-keybinding of the button
  position?: string;
  hint?: boolean; // false: the button has its own tooltip
  children: ReactNode;
};

export function KeybindingTip({ shortcut, position = "bottomright", hint = true, children }: Props) {
  const id = useId();

  return (
    <>
      <span className="keybinding-wrap" popoverTarget={id} popoverTargetAction="hide" data-popover-hover>
        {children}
      </span>
      <span id={id} popover={hint ? "hint" : "manual"} data-popover className={`${position} keybinding-tip`}>
        {formatShortcutValue(shortcut, detectPlatform())}
      </span>
    </>
  );
}
```

```css
/* KeybindingTip.css: as big as the button, otherwise the tooltip covers it */
.keybinding-wrap {
  display: inline-flex;
}
```

```tsx
<KeybindingTip shortcut="alt+s">
  <button type="button" data-keybinding="alt+s" onClick={save}>
    Save
  </button>
</KeybindingTip>
```

- `activate()` of `keys-opus56` is called once, in an effect of the root component, not here
- `popoverTargetAction="hide"` has to stay: without it every click of the button toggles the tooltip

## Another position

Default is `bottomright`. Change it when it covers something or the user asks for another place:

```tsx
<KeybindingTip shortcut="alt+s" position="top">
```

## Button with its own tooltip

`hint={false}` on the shortcut, because two hints close each other, and a different side:

```tsx
<KeybindingTip shortcut="alt+s" hint={false}>
  <button type="button" interestfor="tip-info" data-keybinding="alt+s" onClick={save}>
    Save
  </button>
</KeybindingTip>
<span id="tip-info" popover="hint" data-popover className="top tooltip">
  Saves the project
</span>
```

## Button in a group

css like `.group > button` (gcp-css: `.button-group`, `.input-group`) breaks with a span in between. No
`KeybindingTip` there, `interestfor` on the button:

```tsx
<div className="button-group">
  <button type="button" interestfor="tip-week" data-keybinding="alt+o" onClick={showWeek}>
    Week
  </button>
</div>
<span id="tip-week" popover="hint" data-popover className="bottomright keybinding-tip">
  {formatShortcutValue("alt+o", detectPlatform())}
</span>
```
