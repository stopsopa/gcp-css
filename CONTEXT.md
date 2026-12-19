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

## Checkbox / radio: look separated from layout

Status: **done** in `gcp-css/gcp-css.css` (2026-12-18), plan and reasoning: `PLAN.md`. The prototype page `layout.html` was removed after its css moved into the file.

- **Look**: `input:is([type=checkbox],[type=radio])` anywhere inside `.gcp-css`. `display: inline-block`, tick / dot as absolutely positioned `::before`, `margin: 0 3px 0 4px`, `vertical-align: -3px`. No rules for `label` or parents, no `cursor`. Error: `:user-invalid`, `aria-invalid="true"` or `[data-error]` on any parent.
- **Layout**: `.option-row` = flex, `align-items: baseline`, `column-gap: 12px`, two child `div`s (first: control, last: label, `helper-text`, `error`). `data-error` goes on the row. Rows one after another form a group (16px between rows, `--gcp-css-field-gap` after the last).
- `checkbox-wrapper` / `radio-wrapper` are gone (decision A of `PLAN.md`): breaking change of markup for CDN users. Their names are kept only in the `.error` selectors, so `.error` of old markup stays hidden.
- Class name `option-row`: taken as is from the proposal.

### Open

- Tests were written without being run (browser runs need the user's go): first `xx test` may show real differences from native (WebKit baseline of native controls, level 2 vertical centre). Treat them as findings, don't raise tolerances silently.
- Not checked by a human yet: Safari, Firefox, fonts other than Google Sans, `index.html` before / after.
