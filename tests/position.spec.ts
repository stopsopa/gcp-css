/**
 * Position and behaviour of the gcp-css checkbox / radio compared with the NATIVE control.
 *
 * Why this file exists:
 *   The promise of gcp-css for checkbox / radio is "it only changes the look, in the flow of the page it behaves
 *   exactly like the native control, in any markup". This file is the proof, and the alarm when a change in
 *   gcp-css/gcp-css.css breaks it.
 *
 * The idea: NO EXPECTED NUMBERS HERE.
 *   compare.html renders every case twice, in the same page: native (data-testid="case-<n>-native") and the same
 *   markup under .gcp-css (data-testid="case-<n>-gcp"). The tests measure both and compare one with the other.
 *   So they hold in every browser, OS and font, and a failure always means "here we differ from native".
 *   Cases are discovered from the page: a new <template data-case> in compare.html is a new test case.
 *
 * What is compared (everything relative to the top left corner of the stage):
 *   level 1 "the same box" (strict)
 *     Every native control gets, inline, width / height / margin / vertical-align read with getComputedStyle
 *     from its gcp twin. It stays a native control (appearance: auto). Then EVERY rect of the two stages has to be
 *     equal: the stage, every element, every line of every text node. Proves that the look adds nothing to the
 *     flow besides those four properties.
 *   level 2 "untouched native"
 *     Native control as the browser draws it (other size, other margins). Only what does not depend on the size:
 *     vertical centre of the control, distance of its margin box to the content before and after it in the
 *     same line, and (when the text wraps the same way) the height of the stage.
 *     This is where margin and vertical-align of our control are verified.
 *   behaviour
 *     The same clicks and keys on both stages: "checked:" log of the page and the focused control must be the same.
 *
 *
 * How to run (never "npx playwright test" directly: playwright.sh makes sure the pages are served):
 *
 *   # this file, all browsers (chromium, firefox, webkit)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position.spec.ts
 *
 *   # this file, all browsers, headed mode (browser windows visible)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position.spec.ts --headed
 *
 *   # single test in debug mode (playwright inspector): one browser, title of the test in -g
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position.spec.ts --project chromium -g "level 1, the same box: every rect equals native (enabled)" --debug
 *
 * All files at once: "xx test" prints the commands. Docker, the same as the github action: "xx test-ci".
 * Details: PLAN.md.
 *
 * This file: level 1. Level 2: position-level2.spec.ts. Behaviour: behaviour.spec.ts. Shared part: lib.ts.
 */
import { test, type Page } from "@playwright/test";
import { STATES, STRICT, round, open, setState, compareAll, type Measurement } from "./lib.ts";

/**
 * Level 1: gives every native control the box of its gcp twin.
 * Values are read from the gcp control, nothing is hardcoded: when the css changes, the test follows.
 */
async function copyBoxToNative(page: Page) {
  await page.evaluate(() => {
    const PROPS = ["width", "height", "margin-top", "margin-right", "margin-bottom", "margin-left", "vertical-align"];

    document.querySelectorAll<HTMLElement>('[data-testid$="-native"]').forEach((native) => {
      const gcp = document.querySelector<HTMLElement>(
        `[data-testid="${native.dataset.testid!.replace(/-native$/, "-gcp")}"]`,
      )!;
      const ours = gcp.querySelectorAll<HTMLInputElement>("input");

      native.querySelectorAll<HTMLInputElement>("input").forEach((input, i) => {
        const style = getComputedStyle(ours[i]);
        PROPS.forEach((prop) => input.style.setProperty(prop, style.getPropertyValue(prop)));
      });
    });
  });
}

// level 1: every rect equal
function diffStrict(native: Measurement, gcp: Measurement) {
  const out: string[] = [];

  if (native.rects.length !== gcp.rects.length) {
    out.push(`number of measured boxes differs: native ${native.rects.length}, gcp ${gcp.rects.length}`);
  }

  native.rects.forEach((n, i) => {
    const g = gcp.rects[i];
    if (!g) {
      return;
    }
    (["x", "y", "w", "h"] as const).forEach((key) => {
      const delta = g[key] - n[key];
      if (Math.abs(delta) > STRICT) {
        out.push(`${n.what}: ${key} native ${round(n[key])}, gcp ${round(g[key])}, delta ${round(delta)}`);
      }
    });
  });

  return out;
}

test.describe("position: gcp-css checkbox / radio against native", () => {
  for (const state of STATES) {
    test(`level 1, the same box: every rect equals native (${state})`, async ({ page }, testInfo) => {
      await open(page);
      await setState(page, state);
      await copyBoxToNative(page);
      await compareAll(page, testInfo, diffStrict);
    });
  }
});
