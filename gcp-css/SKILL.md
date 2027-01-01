---
name: gcp-css
description: gcp-css
---

# Final important instruction

Very important: When given element should navigate to different url then make it <a> tag and when it supposed to trigger javascript then make it a <button>

# copying assets from this skill to the project

Assets: `gcp-css.css` and `gcp-css-icons.css` (optional: only when the project needs icons, see "Icons in buttons").

First read `ai.md` in the project root, section `# gcp-css`: it says where they are.

```md
# gcp-css

- [gcp-css.css](path/to/gcp-css.css)
- [gcp-css-icons.css](path/to/gcp-css-icons.css)
```

- Listed there: use that copy and follow the comment at its top. Do not copy or import it again.
- Not listed: search the project for the file. Still not found: copy it from this skill and import it once.
  Then add the link to `ai.md` (create the file and the `# gcp-css` section when missing, keep the rest of `ai.md`).
- Then in ai.md make sure to leave note in format above where `gcp-css.css` was downloaded or found, the same for `gcp-css-icons.css`

# cdn mode

Use this mode only when the user asks for it ("cdn mode", "from cdn", "don't copy the css").

In this mode do not copy `gcp-css.css` into the project. Import the main css directly from:

```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/stopsopa/gcp-css@main/gcp-css/gcp-css.css" />
```

Icons, only when needed: `gcp-css-icons.css` is the exception, it is always a local file, because the project adds
its own icons to it. Download it once from `https://cdn.jsdelivr.net/gh/stopsopa/gcp-css@main/gcp-css/gcp-css-icons.css` into the
project (see "copying assets" above: find it first, register it in `ai.md`).

## 1. Setup

Copy `gcp-css.css` from this skill's directory (next to this `SKILL.md`) into the project, import it as you wish.

The file does not come with the font nor it set a font. It controls use `font-family: inherit`, so set the font on the page.

## 2. Turning styles on and off

Absolutely nothing is styled until a `gcp-css` class is present. This class is the enabler of all what it brings.

| Class        | Effect                                                     |
| ------------ | ---------------------------------------------------------- |
| `gcp-css`    | styles this element and everything inside it               |
| `no-gcp-css` | turns styles off for this element and everything inside it |

The closest of the two, looking from an element up through its parents, wins. `gcp-css` nested inside `no-gcp-css` turns the styles on again.

Usual choice: put `gcp-css` once on the `<form>`. It also works on a single element (`<div class="gcp-css input-wrapper">`, `<p class="gcp-css">`).

## 3. Components

Element order inside a wrapper is part of the contract. The CSS uses sibling selectors, so a wrong order silently breaks the look.

### Text input

```html
<div class="input-wrapper">
  <input type="text" id="name" name="name" placeholder=" " aria-describedby="name-helper" />
  <label for="name">Project name *</label>
  <div class="error" id="name-error">This field is required</div>
  <div class="helper-text" id="name-helper">Lowercase letters and digits</div>
</div>
```

Rules:

- `<label>` comes directly after the control. Not before it, and nothing in between.
- `placeholder` must be present and not empty. A single space is enough. Without it the label never floats. Real placeholder text is fine: it is shown only while the field has focus.
- `.error` and `.helper-text` are optional. They are shown in the order they appear in the HTML.
- One control per `input-wrapper`.
- Works for every text-like type: `text`, `email`, `password`, `number`, `search`, `tel`, `url`.
- **The floating `<label>` is the only label of the field. Do not put a heading, caption or second label above it**
  (`<h2>Search</h2>`, `<p><strong>Search:</strong></p>`). That is the point of a floating label: it names the field while
  taking no space of its own, and the form stays compact and clean. If the label alone does not say enough, make the label
  text more specific (`Automatic test: speed` instead of a heading `Automatic test` above a field labelled `Speed`) or use
  `.helper-text`. The same applies to textarea and select.

### Number changed by dragging

`data-gcp-number` on `<input type="number">`: press and move the mouse (or a finger) left / right to change the value (like in Photoshop).

```html
<script type="module" src="/path/in/project/gcp-css-number.js"></script>

<div class="input-wrapper">
  <input type="number" id="width" name="width" data-gcp-number placeholder=" " min="0" max="100" step="5" />
  <label for="width">Width</label>
</div>
```

- Needs `gcp-css-number.js`, loaded once per page. It is a generated file, not in the repository: download it from
  `https://stopsopa.github.io/gcp-css/gcp-css/gcp-css-number.js` (source: `gcp-css-number.ts` next to this `SKILL.md`). The CSS alone gives only the `ew-resize`
  cursor, so do not use the attribute without the module.
- Inputs added to the page later work too, there is nothing to initialize.
- 1 pixel = 1 `step`, with Shift 10 steps. `data-gcp-number-pixels="5"` (optional, default `1`): 1 step every 5 pixels.
- `min` and `max` are respected.
- Touch: horizontal move changes the value, vertical scrolls the page, tap focuses. The module sets `touch-action` itself.
- Fires `input` on every change and one `change` at the end of the drag. Disabled and readonly inputs are skipped.

### Textarea

Same as text input, with `<textarea>` in place of `<input>`.

```html
<div class="input-wrapper">
  <textarea id="desc" name="desc" placeholder=" " rows="4"></textarea>
  <label for="desc">Description</label>
</div>
```

### Select

```html
<div class="input-wrapper">
  <select id="type" name="type" required>
    <option value="" selected></option>
    <option value="compute">Compute Engine</option>
    <option value="storage">Cloud Storage</option>
  </select>
  <label for="type">Resource type</label>
</div>
```

- The first option must be empty with `value=""`. While it is selected, the label sits inside the field like a placeholder. Any option with a non-empty `value` makes the label float.
- Every real option needs a non-empty `value` attribute.
- No `placeholder` on a select.

### Checkbox / radio without a row

Every `<input type="checkbox">` and `<input type="radio">` inside a `gcp-css` area gets the look. Nothing else changes:
it stays in the flow exactly like the native control, so any markup that works with a native checkbox works here.
No wrapper, no class.

```html
<label><input type="checkbox" name="news" /> Send me news</label>

<input type="radio" id="yes" name="answer" /> <label for="yes">Yes</label> <input type="radio" id="no" name="answer" />
<label for="no">No</label>

<p>I have read <input type="checkbox" name="read" /> the whole document.</p>
```

- Use this for simple cases: options in one line, a control in a sentence, a table cell, a label on the left.
- The library adds no rule for the `<label>` here: its font, colour and cursor are the page's.
- For a label with a long text, helper text or an error message use `option-row` below.

### Checkbox

`option-row` is only the arrangement: control on the left, texts in a column on the right.

```html
<div class="option-row">
  <div><input type="checkbox" id="agree" name="agree" /></div>
  <div>
    <label for="agree">I agree to the terms and conditions</label>
    <div class="helper-text">Please read the policies first.</div>
    <div class="error">You must check this box to continue.</div>
  </div>
</div>
```

- Exactly two child `div`s: the first holds only the control, the second holds `label`, optional `helper-text`, optional `error`.
- Text never wraps under the box.
- One option per `option-row`.

### Radio group

One `option-row` per option, rows directly one after another. That is the whole group: no element around it is needed.

```html
<div class="option-row">
  <div><input type="radio" id="plan-standard" name="plan" checked /></div>
  <div>
    <label for="plan-standard">Standard plan</label>
    <div class="helper-text">Basic compute resources.</div>
  </div>
</div>
<div class="option-row">
  <div><input type="radio" id="plan-advanced" name="plan" /></div>
  <div>
    <label for="plan-advanced">Advanced plan</label>
    <div class="helper-text">For data-intensive workloads.</div>
  </div>
</div>
```

The look comes from the `type` of the input, so a list of checkboxes is written the same way. Keep the rows adjacent:
the spacing of the group depends on it.

`checkbox-wrapper` and `radio-wrapper` are the old markup (flat `input` + `label` in one wrapper). They no longer do
the layout. When you meet them, rewrite to `option-row`.

### Buttons

```html
<button type="submit">Save</button> <button type="button" class="secondary">Cancel</button>
```

- Default: blue background, white text.
- `class="secondary"`: no background, blue text, light tint on hover.
- Also styled: `<input type="submit">`, `<input type="button">`, `<input type="reset">`.
- `class="gcp-error"`: error look of this one button (red background, or red text and outline with `secondary`).

Link that looks like a button (use it for navigation, keep `<button>` for actions):

```html
<a href="/projects" class="gcp-css">Projects</a> <a href="/back" class="gcp-css secondary">Back</a>
```

- `class="gcp-css"` directly on the `<a>` gives exactly the button look (no underline). `secondary` works the same as on buttons.
- It works inside a `gcp-css` area and on its own. A plain `<a>` inside a `gcp-css` area stays a regular link.
- For a standalone regular link outside any `gcp-css` area, wrap it: `<span class="gcp-css"><a href="...">link</a></span>`.
- `target="_blank"` still adds the "opens in new tab" icon, in the color of the button text.
- Disabled: `<a>` has no `disabled` attribute. Use `<a class="gcp-css" aria-disabled="true">` and leave out `href`.

### Icons in buttons

```html
<link rel="stylesheet" href="/path/in/project/gcp-css-icons.css" />

<button type="button">Options <span class="gcp-icon" data-icon="caret-down"></span></button>
<a href="/repo" class="gcp-css secondary"><span class="gcp-icon" data-icon="github"></span> Repo</a>
<button type="button" aria-label="GitHub"><span class="gcp-icon" data-icon="github"></span></button>
```

- Never paste `<svg>` into the html. The span is always empty, `data-icon` is a name from the list in
  `gcp-css-icons.css` (next to this `SKILL.md`). In the list now: `caret-down`, `github`.
- `gcp-css-icons.css` is the ONE special css file of the project for all svgs of icons: no svg in any other place
  (html, other css, js). The project extends its copy: every icon it needs is found (for example with the
  `stopsopa_icons` skill, https://icon-sets.iconify.design) and added there under a custom name, picked for this
  project (what the icon means here, for example `delete`, `open-menu`, not necessarily the name from the icon set).
  Keep the original name in a comment above the rule (`/* stash:caret-down */`).
- New icon = one rule in that file, steps in its top comment:
  `.gcp-icon[data-icon="name"] { --gcp-icon: url('data:image/svg+xml,<svg ...>'); }` (`#` written as `%23`).
  Before adding, check whether the list already has it. Name missing in the list = a full square in the color of the text.
- Works in `<button>` and `<a class="gcp-css">`, alone or in a `button-group`. Not in `<input type="submit">` (no
  children): use `<button type="submit">`.
- Position = order in the html: before the text is left, after the text is right. Do not add margins or wrappers:
  the gap, the vertical alignment and the smaller space to the border on the side of the icon are done by the CSS.
- Color = color of the text: white in primary, blue in `secondary`, red with `gcp-error`.
- Icon only: the span as the only element + `aria-label` on the button / link = square button of the normal height.
  `aria-label` is required: it is the signal for the CSS (it can't see whether there is text) and the name for
  screen readers.

### Size of buttons

```html
<div class="gcp-small">...buttons, button groups, icons...</div>
<button type="button" class="gcp-small">Save</button>
<div style="--gcp-css-button-scale: 1.25">...</div>
```

- `class="gcp-small"`: smaller buttons, on a button or any parent. Every kind: primary, `secondary`, `gcp-error`,
  `<input>`, `<a class="gcp-css">`, icons, icon only, `button-group`.
- One variable: `--gcp-css-button-scale` (`1` normal, `gcp-small` = `0.8`). It scales only the spaces: padding
  (left / right), height (space above / below the text) and distances icon - text / border. Font, icons and
  corners keep their size. Do not change sizes of buttons in other ways.

### Button group

Buttons stuck together side by side (segmented look): wrap them in `button-group`.

```html
<div class="button-group">
  <button type="button">Day</button>
  <button type="button">Week</button>
  <button type="button">Month</button>
</div>
```

- Only the outer corners of the group stay round.
- Directly inside: only `<button>`, `<input type="submit|button|reset">` or `<a class="gcp-css">`, no other elements.
  Each of them can be wrapped in one `<span>`, for example to bind a tooltip to the span: `<span><button>Week</button></span>`.
- Primary buttons are separated by a 1px gap (only between two primary). `class="secondary"` buttons get an outline in a group, so each button is visible. Both kinds can be mixed: primary and secondary touch, the outline is the separator.
- The group is inline, like a single button: another button or text can stand next to it.
- As a form field: add `helper-text` and / or `error` after the buttons, inside the group. The group is then a block,
  with the texts under the buttons and the usual space below.

  ```html
  <div class="button-group">
    <button type="button" class="secondary">Low</button>
    <button type="button" class="secondary">Medium</button>
    <button type="button" class="secondary">High</button>
    <div class="helper-text">Priority of the project.</div>
    <div class="error">Pick a priority.</div>
  </div>
  ```

- Error: `data-error` on the group shows `.error` and turns the buttons red (outline and text of secondary, background of primary).
- One button red: `class="gcp-error"` on that button (inside a group or alone, primary or `secondary`). The rest of the group stays as it is.
- Disabled: native `disabled` on the buttons. When every button is disabled the helper text is dimmed too.
- It is only the look. Which button is "active" is up to the page (for example primary for the active one, `secondary` for the rest).

### Input with buttons

Buttons stuck to the left and / or right side of a field: `input-group` around the buttons and a regular `input-wrapper`.

```html
<div class="input-group">
  <button type="button" class="secondary"><span class="gcp-icon" data-icon="github"></span> GitHub</button>
  <div class="input-wrapper">
    <input type="text" id="repo" name="repo" placeholder=" " aria-describedby="repo-helper" />
    <label for="repo">Repository</label>
  </div>
  <button type="button" aria-label="Options"><span class="gcp-icon" data-icon="caret-down"></span></button>
  <div class="error" id="repo-error">Repository not found</div>
  <div class="helper-text" id="repo-helper">Name of the repository</div>
</div>
```

- Exactly one `input-wrapper`, with only the control and its `label`. Text input or `select`, not `textarea`.
- Any number of buttons before and after it: the same elements as in `button-group`, directly inside, no wrappers.
- `error` and `helper-text` are the last children of the `input-group`, not of the `input-wrapper`.
- Error: `data-error` on the `input-group`. The field turns red, the buttons keep their look.
- Buttons get the height of the field, the field takes the rest of the width. Do not set sizes.

### Text and links

`h2` is a small section heading, `p` is a small gray paragraph, `a` is an underlined blue link.

Use `h2` to name a **section** of a form (a group of several fields) or a checkbox / radio group, which has no label of
its own. Do not use it as a title of a single input, textarea or select: those are named by their floating label (see
"Text input").
`<a target="_blank">` gets an "opens in new tab" icon automatically. Do not add your own icon.

## 4. States

| State            | How to set it                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Error            | `data-error` attribute on the wrapper (`input-wrapper`, `input-group`, `option-row`, `button-group`). Checkbox / radio without a row: `aria-invalid="true"` on the control |
| Error, automatic | native validation: `required`, `type="email"`, `pattern`, `min`... The browser applies the same look after the user has interacted with the field or tried to submit       |
| Error, 1 button  | `class="gcp-error"` on the button or `<a class="gcp-css">`, alone or in a `button-group`                                                                                   |
| Disabled         | native `disabled` attribute on the control or button                                                                                                                       |
| Hide helper      | `hide-helper` class on the wrapper or any parent                                                                                                                           |

- `.error` elements are hidden by default and visible only in the error state. Always write them in the HTML, do not create them from JavaScript.
- `data-error` goes on the wrapper, never on the control.
- In a group every `option-row` has its own `data-error`: set it on the rows which should show the error.
- `data-error` on any parent also turns the checkboxes / radios inside it red.
- In a radio/checkbox group only the disabled option is dimmed.

## 5. Accessibility

The CSS cannot do this part. Add it in the HTML.

- Every control has an `id`, every label a matching `for`.
- Give helper and error elements ids (`<id>-helper`, `<id>-error`) and point the control at the helper: `aria-describedby="name-helper"`.
- When you set the error state from JavaScript, also set `aria-invalid="true"` on the control and add the error id: `aria-describedby="name-helper name-error"`. Remove both when the error is cleared.
- Do not list the error id in `aria-describedby` permanently. Screen readers read referenced elements even when they are hidden.

## 6. Theming

Override CSS variables on `:root` or on any container.

| Variable                    | Default   | Used for                                                                                                    |
| --------------------------- | --------- | ----------------------------------------------------------------------------------------------------------- |
| `--gcp-css-primary`         | `#1a73e8` | focus ring, buttons, checked state                                                                          |
| `--gcp-css-primary-hover`   | `#1765cc` | primary button hover                                                                                        |
| `--gcp-css-link`            | `#0c67df` | links                                                                                                       |
| `--gcp-css-error`           | `#d93025` | error state                                                                                                 |
| `--gcp-css-border`          | `#99999b` | field border                                                                                                |
| `--gcp-css-text`            | `#3c4043` | field text, checkbox/radio labels                                                                           |
| `--gcp-css-gray-text`       | `#5f6368` | floating label, helper text                                                                                 |
| `--gcp-css-bg`              | `#ffffff` | field background. Must match the background behind the form, the floating label uses it to cover the border |
| `--gcp-css-font-size`       | `16px`    | fields and labels                                                                                           |
| `--gcp-css-small-font-size` | `12px`    | floated label, helper, error                                                                                |
| `--gcp-css-field-gap`       | `19px`    | space below each wrapper                                                                                    |
| `--gcp-css-icon-size`       | `18px`    | icon in a button                                                                                            |
| `--gcp-css-icon-gap`        | `4px`     | space icon - text                                                                                           |
| `--gcp-css-button-scale`    | `1`       | spaces of buttons: padding, height, icon distances; not the text (`gcp-small` = `0.8`)                      |
| `--gcp-css-icon-edge`       | `7px`     | space icon - border of the button, on the side of the icon (normal padding: 12px)                           |

Keep `--gcp-css-font-size` at 16px or more, otherwise iOS Safari zooms the page when a field gets focus.

## 7. Do not

- Do not put `<label>` before the control, and do not wrap the control in the label (inside `input-wrapper`. A checkbox / radio without a row takes any markup).
- Do not omit `placeholder` on `input` / `textarea`.
- Do not add a heading or an extra label above a field with a floating label (`input`, `textarea`, `select`). The
  floating label is its name: a second one only repeats it and takes the space the floating label saves.
- Do not use `checkbox-wrapper` / `radio-wrapper`: use `option-row`.
- Do not put anything except the two `div`s directly inside `option-row`, and nothing except the control in the first one.
- Do not put two controls in one `input-wrapper`. For two fields side by side, put two wrappers in your own grid or flex container.
- Do not write CSS for borders, focus rings or label positions of these components. Change variables instead.
- Do not add JavaScript to float the label. It is pure CSS.
- Do not use the class names `error` and `helper-text` for other things inside a wrapper.
- Do not put `<svg>` or text inside `<span class="gcp-icon">`, and do not style it (size, color, margin).

## 8. Browser support

The file uses CSS nesting, `:has()` and `@scope`. It needs Chrome 118+, Safari 17.4+, Firefox 146+. In an older browser the whole file is ignored and the form shows as plain unstyled HTML, still usable.
Icons also need `mask` without a prefix and the `lh` unit: Chrome 120+.

## 9. Complete example

Every component and state of the library in one form.

```html
<!-- link styled as a button, outside any gcp-css area -->
<a href="/projects" class="gcp-css secondary"><span class="gcp-icon" data-icon="github"></span> Projects</a>

<form class="gcp-css">
  <h2>Project</h2>
  <p>Details of the new project. See the <a href="/docs" target="_blank">documentation</a>.</p>

  <div class="input-wrapper">
    <input type="text" id="name" name="name" placeholder=" " required aria-describedby="name-helper" />
    <label for="name">Project name *</label>
    <div class="error" id="name-error">Project name is required</div>
    <div class="helper-text" id="name-helper">Lowercase letters and digits</div>
  </div>

  <!-- error state set from JavaScript: data-error on the wrapper, aria on the control -->
  <div class="input-wrapper" data-error>
    <input
      type="email"
      id="email"
      name="email"
      placeholder="name@example.com"
      aria-invalid="true"
      aria-describedby="email-helper email-error"
    />
    <label for="email">Contact email</label>
    <div class="error" id="email-error">This email is already taken</div>
    <div class="helper-text" id="email-helper">Notifications are sent here</div>
  </div>

  <!-- two fields side by side: two wrappers in the page's own flex container -->
  <div style="display: flex; gap: 16px">
    <div class="input-wrapper">
      <input type="number" id="cpu" name="cpu" placeholder=" " min="1" max="64" />
      <label for="cpu">CPU count</label>
    </div>
    <div class="input-wrapper">
      <input type="text" id="region" name="region" placeholder=" " value="europe-west1" disabled />
      <label for="region">Region</label>
    </div>
  </div>

  <div class="input-wrapper">
    <select id="type" name="type" required>
      <option value="" selected></option>
      <option value="compute">Compute Engine</option>
      <option value="storage">Cloud Storage</option>
    </select>
    <label for="type">Resource type</label>
    <div class="error" id="type-error">Select a resource type</div>
  </div>

  <!-- hide-helper: helper texts inside are not shown -->
  <div class="input-wrapper hide-helper">
    <textarea id="desc" name="desc" placeholder=" " rows="4"></textarea>
    <label for="desc">Description</label>
    <div class="helper-text">Hidden by hide-helper</div>
  </div>

  <h2>Plan</h2>
  <div class="option-row">
    <div><input type="radio" id="plan-standard" name="plan" checked /></div>
    <div>
      <label for="plan-standard">Standard plan</label>
      <div class="helper-text">Basic compute resources.</div>
    </div>
  </div>
  <div class="option-row">
    <div><input type="radio" id="plan-advanced" name="plan" /></div>
    <div>
      <label for="plan-advanced">Advanced plan</label>
      <div class="helper-text">For data-intensive workloads.</div>
    </div>
  </div>
  <div class="option-row">
    <div><input type="radio" id="plan-legacy" name="plan" disabled /></div>
    <div>
      <label for="plan-legacy">Legacy plan</label>
      <div class="helper-text">No longer available.</div>
    </div>
  </div>

  <div class="option-row">
    <div><input type="checkbox" id="agree" name="agree" required /></div>
    <div>
      <label for="agree">I agree to the terms and conditions</label>
      <div class="error">You must agree to continue.</div>
    </div>
  </div>

  <!-- checkbox / radio without a row -->
  <p>
    <label><input type="checkbox" name="news" /> Send me news</label>
  </p>
  <p>
    <input type="radio" id="backup-yes" name="backup" /> <label for="backup-yes">Backup</label>
    <input type="radio" id="backup-no" name="backup" aria-invalid="true" /> <label for="backup-no">No backup</label>
  </p>

  <h2>Priority</h2>
  <!-- button group as a form field, in error state -->
  <div class="button-group" data-error>
    <button type="button">Low</button>
    <button type="button" class="secondary">Medium</button>
    <button type="button" class="secondary">High</button>
    <div class="helper-text">Priority of the project.</div>
    <div class="error">Pick a priority.</div>
  </div>

  <!-- inline button group with icons -->
  <div class="button-group">
    <button type="button" class="secondary">Day</button>
    <button type="button" class="secondary">Week</button>
    <button type="button" class="secondary">Options <span class="gcp-icon" data-icon="caret-down"></span></button>
  </div>
  <button type="button" class="secondary" aria-label="GitHub"><span class="gcp-icon" data-icon="github"></span></button>

  <!-- area without the styles inside a gcp-css area -->
  <div class="no-gcp-css">
    <button type="button">Native button</button>
    <div class="gcp-css"><button type="button">Styled again</button></div>
  </div>

  <button type="submit">Create</button>
  <button type="button" class="secondary">Cancel</button>
  <button type="button" class="gcp-error">Delete</button>
  <button type="button" class="secondary gcp-error">Discard</button>
  <button type="button" disabled>Archive</button>
  <input type="reset" value="Reset" />
  <a href="/help" class="gcp-css secondary">Help</a>
  <a class="gcp-css" aria-disabled="true">Export</a>
</form>
```

```js
// error state toggled from JavaScript (see "States" and "Accessibility")
wrapper.toggleAttribute("data-error", hasError);
```
