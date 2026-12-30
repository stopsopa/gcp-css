# CONTEXT

Working notes for the repository. Keep this file up to date when pages or conventions change.

## compare.html

Purpose: show, case by case, how a native `<input type="checkbox|radio">` behaves and how the gcp-css one behaves in exactly the same markup.
Linked from `index.html` (under the leak test link). Uses the local `gcp-css/gcp-css.css`.

### How it works

- Every case is ONE `<template data-case data-kind="checkbox|radio" data-title data-note [data-narrow]>`; the script at the bottom renders it two times, both inside one `div` so the structure is identical:
  1. **native**: markup inside a plain `<div>`, no gcp-css. `data-testid="case-<n>-native"` on its stage.
  2. **gcp-css**: same markup inside `<div class="gcp-css">`, nothing else added. `data-testid="case-<n>-gcp"`.
- `id`, `for`, `name` get a per-column suffix, so copies are independent (radio groups too).
- Under each column an `<output>` logs the checked state of every input (updated on `change`).
- Sticky bar: outline input/label boxes; disable all controls.
- Each case shows its markup (always visible, no collapsing) in a read-only `<ace-editor lang="html">` (loaded from the CDN script in `<head>`, see the ace-editor-web-component skill).
- To add a case: add another `<template data-case ...>`. No other change needed.

### Why two columns

Since the look was separated from the layout (css banner "CHECKBOX & RADIO: LOOK") every checkbox / radio under `.gcp-css` is styled and has to flow exactly like the native one. The two columns are that claim, case by case. There was a third column (`checkbox-wrapper` / `radio-wrapper` around the same markup): removed together with those wrappers.

### Test mode and tests

- `compare.html?test`: no `ace-editor`, and `html.test` rules force the same font / margin / padding on everything in a stage except the controls. Only the controls are left to differ.
- Tests are split per kind, each runnable alone (3 run modes in the top comment of each): `tests/position.spec.ts` (level 1), `tests/position-level2.spec.ts` (level 2), `tests/behaviour.spec.ts`; shared part (open page, discover cases, measure) in `tests/lib.ts` (not a spec).
- They open that url and compare the gcp column with the native column numerically (no expected values in the test). Level 1: native control gets the box of ours (computed `width`, `height`, `margin`, `vertical-align`), every rect must be equal. Level 2: native untouched, only size independent things (vertical centre, gaps to neighbours, line height). Behaviour: same clicks and keys, same `checked:` log and focus.
- A new `<template data-case>` is automatically a new test case.
- Run: `/bin/bash playwright.sh [--headed | --project chromium -g "title" --debug]` (local browsers; `xx test` only prints these commands), `xx test-ci` (docker, `playwright-docker.sh`, the same as job `test` in `.github/workflows/pages.yml`, which gates the deploy). Both use `server.sh` (= `xx server`) on the host through `server-ensure.sh`: reused when already running, else started and stopped.

## compare-buttons.html

Purpose: the twin of `compare.html` for buttons and links (`<a class="gcp-css">`). Linked from `index.html` and `compare.html`.

- Every case is one `<template data-case data-title data-note [data-narrow]>`, rendered 3 times:
  1. **native**: every `gcp-css` class removed (also from `<a class="gcp-css">`: a plain link). `data-testid="case-<n>-native"`.
  2. **gcp-css**: the same markup in `<div class="gcp-css">`. `data-testid="case-<n>-gcp"`.
  3. **alone**: like 2, every `.button-group` unwrapped. `data-testid="case-<n>-alone"`. Promise: a grouped button is the same as alone (height, font, text position, states, clicks, focus), only corners, borders between and spaces may differ.
- Log under each column: size (w x h) of every button, last click / focus (`(keyboard)` = activated by a key).
- Bar: outline, disable everything (links: `aria-disabled` + no `href`, original state restored on uncheck), `gcp-small` on every stage, `gcp-error` on every button, slider for `--gcp-css-button-scale` (inline on every stage) with `style="..."` ready to copy.
- Links keep the keyboard of a link (Enter yes, Space no): css can't change it, the page says it.
- No tests yet (no `?test` mode).

## number.html

Purpose: playground of `gcp-css/gcp-css-number.js`: `<input type="number" data-gcp-number>` changed by pressing and moving the mouse or a finger left / right. Linked from `index.html`.

- Source is `gcp-css/gcp-css-number.ts`. The `.js` is git-ignored: run `xx transpile` (`--watch`) after a clone and after every change, `xx type` only checks types. The github action builds it for github pages. It is not on jsdelivr (`@main` serves only committed files).
- The module is optional and separate, `gcp-css.css` stays css only. It has only listeners on `document` (event delegation), no init. How it works: its top comment.
- The css part is one rule, banner "DRAGGABLE NUMBER": `cursor: ew-resize`. It depends on the attribute only, css can't know whether the module is loaded.
- The native up / down arrows are recognized by an `input` event which comes before the drag starts: the press is then left to the browser.
- `toggle` button like in `leak.html`, but with the local `gcp-css/gcp-css.css`, loaded at the start. The module stays loaded.
- Live "HTML of the form" panel: `source-panel.js` + `source-panel.css`, shared with `index.html`. The form to print is the selector in `data-form` of `<pre id="source">`.
- No tests yet.

## Input group

`.input-group` = buttons stuck to the sides of a field, demo: section "Input with buttons" of `index.html` (label + icon, then icons only).

- The field is a nested regular `.input-wrapper`, not a bare input: the label overlaps the input in the grid of the wrapper, and a disabled button doesn't dim the field.
- Demo repeats the 8 rows for `<select>` and for `composite-select`. The web component is `no-gcp-css`: its square corners and `margin: 1px` (its border is a ring outside of its box) are in the `<style>` of `index.html`, not in the library. `index-select.js` sets up every `composite-select` of the page.
- `error` / `helper-text` are children of the group. `data-error` goes on the group, buttons don't turn red (they are actions, not the value).

## Checkbox / radio: look separated from layout

Status: **done** in `gcp-css/gcp-css.css` (2026-12-18), plan and reasoning: `PLAN.md`. The prototype page `layout.html` was removed after its css moved into the file.

- **Look**: `input:is([type=checkbox],[type=radio])` anywhere inside `.gcp-css`. `display: inline-block`, tick / dot as absolutely positioned `::before`, `margin: 1px 3px 0 4px` (top 1px: the line gets as tall as with native in Chromium), `vertical-align: -3px`. No rules for `label` or parents, no `cursor`. Error: `:user-invalid`, `aria-invalid="true"` or `[data-error]` on any parent.
- **Layout**: `.option-row` = flex, `align-items: baseline`, `column-gap: 12px`, two child `div`s (first: control, last: label, `helper-text`, `error`). `data-error` goes on the row. Rows one after another form a group (16px between rows, `--gcp-css-field-gap` after the last).
- `checkbox-wrapper` / `radio-wrapper` are gone (decision A of `PLAN.md`): breaking change of markup for CDN users. Their names are kept only in the `.error` selectors, so `.error` of old markup stays hidden.
- Class name `option-row`: taken as is from the proposal.

### Open

- Tests run only in Chromium for now (decision 2026-12-19, `playwright.config.ts`): native checkbox / radio has its baseline 1px (Firefox) / 2px (WebKit) above its bottom edge, Chromium at the bottom edge, one `vertical-align` can't match all three. Behaviour tests passed in all three. Options left: per-engine css (`@supports` hacks) or tolerances per engine.
- Not checked by a human yet: Safari, Firefox, fonts other than Google Sans, `index.html` before / after.
