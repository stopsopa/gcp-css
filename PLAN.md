# PLAN: checkbox and radio, look separated from layout

Status: implemented (2026-12-18), class name `option-row`, decision A (wrappers replaced). Not done: nothing was run in a browser, see "Left to do".
Prototype `layout.html` was removed after its css moved into `gcp-css/gcp-css.css`. Native against ours, case by case: `compare.html`. Notes: `CONTEXT.md`.

## Left to do

- `npx playwright install`, then `xx test` and `xx test-ci`: tests were written without running them. Differences they report are findings about the css (or the test), decide case by case.
- Look at `index.html` (checkbox and radio sections) and `compare.html` in Chrome, Safari, Firefox.
- `index.js`: the `WRAPPERS` line was changed by hand to match `index.ts` (no transpiler in this repository); regenerate it when the transpiler is at hand. Keep `playwright.config.ts` and `tests/` out of the transpiler.

## Goal

1. A checkbox / radio inside `.gcp-css` gets the GCP look and otherwise behaves exactly like the native control: inline, in any markup (label around it, text on the left, in the middle of a `<p>`), no wrapper and no class needed.
2. The arrangement "box on the left, label + helper + error in a column on the right" is a separate, minimal set of rules which knows nothing about the look.
3. Both together give the same picture as the current form on `index.html` ("Checkbox section", "Radio section").

## Why

Today both things are one block (`&:is(.checkbox-wrapper, .radio-wrapper)`, banner `CHECKBOX & RADIO`):

- without the wrapper the control is not styled at all,
- the wrapper is a grid which accepts only flat `input + label [+ helper-text] [+ error]`; label around the input, label before the input, input in a sentence all break (`compare.html`, cases 3-12).

## Part 1: normalise the standalone control (look)

Selector: `input:is([type="checkbox"], [type="radio"])` inside the scope. No rule for `label`, no rule for the parent.

| Property                                      | Value                                                      | Reason                                                                                                       |
| --------------------------------------------- | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| `display`                                     | `inline-block`                                             | same as native (today: `grid`, which makes it a block-level box)                                             |
| tick / dot                                    | `::before`, `position: absolute; inset: 0; margin: auto`   | control has no in-flow content, so only `vertical-align` places it                                           |
| `margin`                                      | `1px 3px 0 4px`                                            | native has a side margin too: `<input> text` must not stick. Top 1px: line as tall as with native (Chromium) |
| `vertical-align`                              | `-3px`                                                     | centers the 18px box on a 16px line (today: `top: 2px`)                                                      |
| `cursor`                                      | not set                                                    | native has none; moves to the layout                                                                         |
| size, border, colours, transition, focus ring | unchanged                                                  | the look stays                                                                                               |
| `:disabled`                                   | `opacity: 0.6` on the control only                         | label is not ours to style here                                                                              |
| error                                         | `:user-invalid`, `[aria-invalid="true"]`, `[data-error] *` | works without a wrapper                                                                                      |

Removed from the look: `display: grid; place-content: center`, `top: 2px`, `cursor: pointer`, `margin-top: 12px` of next options, every `label` rule.

## Part 2: minimal layout rules

One class, two child `div`s. Working name: `option-row`.

```html
<div class="option-row">
  <div><input type="radio" id="x" name="plan" /></div>
  <div>
    <label for="x">Standard Plan</label>
    <div class="helper-text">Basic compute resources.</div>
    <div class="error">Not available.</div>
  </div>
</div>
```

The whole set:

```css
.option-row {
  display: flex;
  align-items: baseline; /* box on the baseline of the first text line */
  column-gap: 12px;
  font-size: var(--gcp-css-font-size);
  color: var(--gcp-css-text);

  > div:first-child {
    flex: none;
  }
  > div:last-child {
    flex: 1;
    min-width: 0;
  }

  input:is([type="checkbox"], [type="radio"]) {
    margin: 0;
    cursor: pointer;
  }
  label {
    cursor: pointer;
  }
  .helper-text,
  .error {
    padding-top: 4px;
  }

  &:is([data-error], :has(:user-invalid)) label {
    color: var(--gcp-css-error);
  }
  &:has(input:disabled) > div:last-child {
    opacity: 0.6;
  }
  &:has(input:disabled) :is(input, label) {
    cursor: not-allowed;
  }
}
.option-row + .option-row {
  margin-top: 16px;
} /* = today: 12px margin + 4px row-gap */
.option-row:not(:has(+ .option-row)) {
  margin-bottom: var(--gcp-css-field-gap);
}
```

`.error` (hidden by default, icon, shown in the error state) is not new css: `.option-row` is added to the two existing selectors, with a descendant instead of a child combinator because of the inner `div`:

- `&:is(.input-wrapper, .checkbox-wrapper, .radio-wrapper) > .error`
- `&:is(...):is([data-error], :has(:user-invalid)) > .error`

## Behaviour changes (intended)

- Every checkbox / radio inside a `.gcp-css` area gets the look, also the ones without a wrapper. Pages with `gcp-css` high up (on `<body>`, on a whole form) will see their plain checkboxes change. Opt out: `no-gcp-css`.
- `data-error` is per row, not per group. `data-error` on any parent still colours the controls.
- A radio group is several rows, not one wrapper.
- Pointer cursor only inside `option-row`.

## Decision before step 3: A taken

What happens to `checkbox-wrapper` / `radio-wrapper`. The css is used from the CDN (`https://stopsopa.github.io/gcp-css/gcp-css/gcp-css.css`), so a push to `main` changes every page using it.

- **A. Replace (taken).** Old block deleted, one way to do it, smallest file. Pages with the old markup lose the two-column layout (controls keep the look, texts flow inline) until they change markup. The old names stay only in the `.error` selectors, so `.error` of old markup is still hidden outside of the error state.
- **B. Keep both for a while.** Old block stays, marked deprecated, and has to reset the new base rules it conflicts with (`display`, `margin`, `vertical-align`, `::before` positioning). More css, two contracts in the skill.

## Steps

1. Agree on the class name (`option-row`) and on decision A / B.
   1a. Tests (section "Tests: position of our control against the native one"): `server.sh`, `playwright.sh`, `playwright-docker.sh`, `tests/position.spec.ts`, `xx test`, `xx test-ci`, job `test` in `pages.yml`. Green on today's css before going further.
2. `gcp-css/gcp-css.css`, look: new block "CHECKBOX & RADIO: LOOK" directly in the scope (css of `layout.html` step 1).
3. `gcp-css/gcp-css.css`, layout: new block "OPTION ROW" (css above); add `.option-row` to the `.error` selectors; remove (A) or deprecate (B) the wrapper block.
4. Top comment of `gcp-css.css`: MARKUP and STATES sections.
5. `index.html`: checkbox and radio sections to `option-row`; `index.ts` `WRAPPERS` selector (toggle errors / disabled) includes `.option-row`; `index.md` rows `F-PLAN`, `CSS-CHECK`.
6. `gcp-css/SKILL.md`: sections Checkbox, Radio group, States, Do not, Complete example. New short section "Checkbox / radio without a row" (the look works anywhere).
7. `compare.html`: third column becomes "gcp-css + option-row" (or is dropped: middle column is now the styled one). `layout.html`: remove the `<style data-step>` prototype css once it is in the file, keep the page as the explanation, or delete it.
8. `leak.html`: nothing has the `gcp-css` class there, confirm nothing changes.
9. `CONTEXT.md`: status from proposal to done.

## Verification

- `xx test` (local browsers) and `xx test-ci` (docker, the same as the github action): position and behaviour of every case of `compare.html` compared numerically with the native twin.
- `compare.html`: native and gcp-css columns flow the same in every case; `checked:` log identical after the same clicks and keys.
- `layout.html` step 6 / `index.html`: screenshot before and after, checkbox and radio sections match (box may move by a pixel: baseline alignment instead of `top: 2px`).
- States: `data-error`, `required` + submit, `disabled`, focus ring with Tab, Space toggles, arrows move within a radio group.
- Chrome, Safari, Firefox. A font other than Google Sans (alignment is `-3px`, tuned for 16px text).
- `npm run style:check`.

## Tests: position of our control against the native one

Status: files exist, never run yet.

### Idea

No expected numbers in the tests. Every case is rendered twice in the same page, in the same browser, in the same run: native and `.gcp-css`. The test measures both and compares one against the other, so it holds on every OS, browser and font, and a failure always means "we differ from native here".

Source of cases: the `<template data-case>` list of `compare.html` (one place, the page a human looks at is the page the test measures). Needed there:

- `data-testid` on every stage: `case-<n>-native`, `case-<n>-gcp` (the third column was dropped; both columns wrap the markup in one `div`, so the structure is identical),
- `?test` in the url: no `ace-editor`, the same `font` / `margin` / `padding` forced on everything in a stage except the controls (otherwise the library's `p` rule and text metrics move everything). Requests outside of our server are aborted by the test.

### What is measured

In the page (`page.evaluate`), per stage, everything relative to the top left corner of the stage:

- `getBoundingClientRect()` of every `input`, `label` and other element of the case,
- rects of every text node (`Range.getClientRects()`): this is what shows where the text after / before the control landed and where it wraps,
- size of the stage itself (height = did the control make the line higher).

Two levels, both for every case, with all controls enabled, disabled and checked:

| Level           | Native twin                                                                                                                                                                 | Assertion                                                                                                                                                                                                                                                                                                                              |
| --------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. the same box | gets, inline, `width`, `height`, `margin`, `vertical-align` read with `getComputedStyle` from its gcp twin (nothing hardcoded); still `appearance: auto`, still native flow | every rect of the gcp stage equals the rect of the native stage, tolerance 0.5px. Proves the look adds nothing to the flow besides those four properties (no `display`, `position`, `float`, pseudo element leaking out)                                                                                                               |
| 2. untouched    | as the browser draws it (13px, own margins)                                                                                                                                 | only what does not depend on the size: vertical centre of the control (1px), distance from the margin box of the control to the content before and after it in the same line, height of the stage. Centre and height only when the text wraps into the same number of lines in both (a wider control may move a word to the next line) |

Level 1 is the strict one. Level 2 answers "is our 18px control where the native 13px one would be" and is where `margin` and `vertical-align: -3px` of Part 1 are verified instead of being trusted.

Plus behaviour, also native against ours: the same clicks (control, label, text) and keys (Tab, Space, arrows in a radio group) on both stages, `checked:` log and `document.activeElement` twin must be identical.

Failure message: case title, element, native rect, our rect, delta; screenshot of the case attached.

Known risk: engines give a native checkbox / radio their own baseline (WebKit). When level 1 fails only there by a constant, it is a finding to decide on, not a tolerance to raise silently.

### Files

| File                          | What                                                                                                                                                                                                                                                                                                                                                                                    |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tests/position.spec.ts`      | the measurements and comparisons above, cases discovered from the page (`[data-testid^="case-"]`), not listed in the test                                                                                                                                                                                                                                                               |
| `playwright.config.ts`        | projects `chromium`, `firefox`, `webkit`; `baseURL` from env `BASE_URL`, default `http://localhost:4286`; no `webServer` (see server)                                                                                                                                                                                                                                                   |
| `server.sh`                   | the script of today's `xx server` moved to a file, `PORT` from env (default 4286), no "press enter". `xx server` keeps the prompt and calls it                                                                                                                                                                                                                                          |
| `server-ensure.sh`            | sourced by the two scripts below, the rule lives once: address answers: use it. Does not: start `server.sh` in the background, wait for it, stop it at the end (only the one it started)                                                                                                                                                                                                |
| `playwright.sh`               | the only way tests are started, everywhere. 1. `server-ensure.sh` for `BASE_URL`. 2. `npx playwright test "${@}"`. Arguments go to playwright (`--project`, `--ui`, `-g`)                                                                                                                                                                                                               |
| `playwright-docker.sh`        | 1. start `server.sh` on the host (the same rule: only if not running). 2. `docker run` the official image `mcr.microsoft.com/playwright:v<version>`, version read from `package.json`, repository mounted, `BASE_URL=http://host.docker.internal:4286` (`--add-host=host.docker.internal:host-gateway`, works on mac and linux). 3. inside: `npm ci` + `/bin/bash playwright.sh "${@}"` |
| `.github/workflows/pages.yml` | new job `test`: checkout + `/bin/bash playwright-docker.sh`, report uploaded as artifact on failure. `deploy` gets `needs: [style, test]`: css which moved a control is not published to the CDN                                                                                                                                                                                        |
| `xx.ts`                       | `test`: `/bin/bash playwright.sh "\${@}"` (browsers of this machine). `test-ci`: `/bin/bash playwright-docker.sh "\${@}"` (the same container and command as the github action)                                                                                                                                                                                                         |
| `package.json`                | `@playwright/test` pinned to an exact version (it is also the tag of the docker image)                                                                                                                                                                                                                                                                                                  |

Server: both modes rely on the same `server.sh` (= `xx server`), always running on the host; a server already started with `xx server` is reused. The container has no server of its own, it only has browsers.

Local (`xx test`) = browsers of this OS, fast, while working. Docker (`xx test-ci`, github action) = linux browsers, identical locally and in CI, so a red CI is reproducible with one command. Results of the two may differ, each compares against its own native control.

Shell scripts follow the `bash-scripting` skill. `.nvmrc` and `.tool-versions` added (node 24, as in `pages.yml`).

### Order

Planned: tests before the css change (with the old css both columns are native, so green proves the harness), then the css. Done differently: everything was written in one go without a browser run, so the first `xx test` checks the harness and the css at once. To separate the two: `git stash -- gcp-css/gcp-css.css`, `xx test` (must be green), `git stash pop`, `xx test`.

## Out of scope

- Other arrangements (text on the left, options in one line, grid of options): they need no class now, plain markup works since Part 1. Add a class only when a real case appears.
- Scaling the control with the font size.
