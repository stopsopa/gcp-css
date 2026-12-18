# CONTEXT

Working notes for the repository. Keep this file up to date when pages or conventions change.

## compare.html

Purpose: show, case by case, how a native `<input type="checkbox|radio">` behaves and how the gcp-css one behaves in exactly the same markup.
Linked from `index.html` (under the leak test link). Uses the local `gcp-css/gcp-css.css`.

### How it works

- Every case is ONE `<template data-case data-kind="checkbox|radio" data-title data-note [data-narrow]>`; the script at the bottom renders it three times:
  1. **native**: markup as is, no gcp-css.
  2. **gcp-css**: same markup inside `<div class="gcp-css">`, nothing else added.
  3. **gcp-css + wrapper**: same markup inside `.gcp-css > .checkbox-wrapper|.radio-wrapper`.
- `id`, `for`, `name` get a per-column suffix, so copies are independent (radio groups too).
- Under each column an `<output>` logs the checked state of every input (updated on `change`).
- Sticky bar: outline input/label boxes; disable all controls.
- Each case shows its markup (always visible, no collapsing) in a read-only `<ace-editor lang="html">` (loaded from the CDN script in `<head>`, see the ace-editor-web-component skill).
- To add a case: add another `<template data-case ...>`. No other change needed.

### Why three columns

The gcp-css styles for checkbox/radio apply only inside `.checkbox-wrapper` / `.radio-wrapper` (see the CSS, section "CHECKBOX & RADIO"). Without a wrapper the control stays native even under `.gcp-css`, so column 2 shows what a user gets by only adding `gcp-css`, column 3 shows what happens when the markup is forced into the wrapper (which expects flat `input + label [+ helper-text, error]`).

### Cases

1. contract: input + label[for] on the right
2. radio group, contract markup
3. label wraps input, text right
4. label wraps input, text left
5. label wraps input, text left and right
6. label[for] before input (text left)
7. label[for] on both sides of the input
8. in `<p>`: input + label[for]
9. in `<p>`: label wraps input
10. in `<p>`: input mid-sentence, no label
11. in `<p>`: label wraps input mid-sentence
12. in `<p>`: radio group, labels wrap inputs, separated by `<br>`
13. long wrapping text, label[for] (narrow)
14. long wrapping text, label wraps input (narrow)
15. label + helper-text + error, `required`
16. checked + disabled / disabled / enabled
17. several checkboxes in a list
18. radio group in fieldset + legend
19. flex row (author's layout)
20. table: box and text in different cells
21. no visible label (aria-label only)
22. label containing a link

### Findings

Open: fill in after reviewing the page in the browser. Known from the CSS: styling needs the wrapper; `label` must follow the input; the grid puts every non-input child in column 2, so a label that wraps the input, or a label before the input, will not look right in column 3.

## layout.html

Purpose: step by step proposal how to separate the LOOK of checkbox / radio from the LAYOUT (box left, texts right).
Linked from `index.html`, under the `compare.html` link. Status: **proposal**. `gcp-css/gcp-css.css` is not changed; the proposed css lives only in this page.

### Why

`compare.html` shows that today look and layout are one thing (`checkbox-wrapper` / `radio-wrapper`): without the wrapper the control is not styled, with it any markup other than flat `input + label` breaks. Decision (user, 2026-12-18): first bring the control back to native behaviour (inline, any markup), only then add classes for specific arrangements. Keep it very simple. The final look has to stay the same as the current form on `index.html`.

### The two layers

1. **Look**: `input:is([type=checkbox],[type=radio])` anywhere inside `.gcp-css`. `display: inline-block`, tick / dot as absolutely positioned `::before`, `margin: 0 3px 0 4px`, `vertical-align: -3px`. No rules for `label` or parents, no `cursor`. Error: `:user-invalid`, `aria-invalid="true"` or `[data-error]` on any parent.
2. **Layout**: `.option-row` = flex, `align-items: baseline`, `column-gap: 12px`, two child `div`s (first: control, last: label, `helper-text`, `error`). `data-error` goes on the row. Rows one after another form a group (16px between rows, which equals the current wrappers: 12px margin + 4px row-gap; `--gcp-css-field-gap` after the last).

```html
<div class="option-row">
  <div><input type="radio" id="x" name="plan" /></div>
  <div>
    <label for="x">Label</label>
    <div class="helper-text">Helper</div>
    <div class="error">Error</div>
  </div>
</div>
```

### How the page works

- `<style data-step>` blocks in `<body>` are live and the script prints the same text in a read-only `<ace-editor lang="css">` right after each: the css shown is the css that runs.
- `<template data-demo data-cols="native gcp" [data-name] [data-title] [data-narrow]>`: rendered in place, one column per entry of `data-cols` (`native` as is, `gcp` inside `<div class="gcp-css">`), markup printed in `<ace-editor lang="html">`. `id` / `for` / `name` get a suffix per column.
- Sticky bar: outline boxes, disable all, `data-error` on every row / wrapper.
- Steps: 0 problem, 1 look, 2 `option-row`, 3 helper + error + states, 4 group spacing, 5 independence, 6 current wrappers vs proposal side by side, 7 what adopting it means.

### Open

- Implementation plan: `PLAN.md` (two parts: normalise the standalone control, then the minimal `option-row` rules; decision A replace / B keep the old wrappers is pending).

- Checked only on a headless Chrome screenshot (2026-12-18): step 1 flows like native, step 6 matches the current wrappers. Not checked: Safari, Firefox, fonts other than Google Sans, interaction (click, keyboard, validation).
- Adoption into `gcp-css.css` is a breaking change of markup for CDN users (`checkbox-wrapper` / `radio-wrapper`); decide whether to keep the old wrappers for a while. Then update `SKILL.md`, `index.html`, top comment of the css.
- Class name `option-row` is a working name.
