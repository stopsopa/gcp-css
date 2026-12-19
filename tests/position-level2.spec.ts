/**
 * Position of the gcp-css checkbox / radio compared with the UNTOUCHED native control (level 2).
 *
 * Why this file exists:
 *   Level 1 (position.spec.ts) gives the native control the box of ours, so it can't tell if margin and
 *   vertical-align of our control are right. Here the native control stays as the browser draws it (other size,
 *   other margins) and only what does not depend on the size is compared: vertical centre of the control,
 *   distance of its margin box to the content before and after it in the same line, and (when the text wraps
 *   the same way) the height of the stage.
 *   The whole idea (no expected numbers, native against gcp, cases from compare.html): top of position.spec.ts.
 *
 * How to run (never "npx playwright test" directly: playwright.sh makes sure the pages are served):
 *
 *   # this file, all browsers (chromium, firefox, webkit)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position-level2.spec.ts
 *
 *   # this file, all browsers, headed mode (browser windows visible)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position-level2.spec.ts --headed
 *
 *   # single test in debug mode (playwright inspector): one browser, title of the test in -g
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/position-level2.spec.ts --project chromium -g "level 2, untouched native: centre, gaps, line height (enabled)" --debug
 *
 * All files at once: "xx test" prints the commands. Docker, the same as the github action: "xx test-ci".
 */
import { test } from "@playwright/test";
import { STATES, STRICT, round, open, setState, compareAll, type Measurement } from "./lib.ts";

// level 2: controls of different height can't be centered better than within one pixel
const CENTER = 1;

// level 2: only what does not depend on the size of the control
function diffLoose(native: Measurement, gcp: Measurement) {
  const out: string[] = [];

  if (native.controls.length !== gcp.controls.length) {
    out.push(`number of controls differs: native ${native.controls.length}, gcp ${gcp.controls.length}`);
  }

  // a control of another width can move a word to the next line: then lines are not comparable
  const sameWrapping = native.textLines === gcp.textLines;

  native.controls.forEach((n, i) => {
    const g = gcp.controls[i];
    if (!g) {
      return;
    }

    if (sameWrapping) {
      const delta = g.centerY - n.centerY;
      if (Math.abs(delta) > CENTER) {
        out.push(
          `${n.what}: vertical centre native ${round(n.centerY)}, gcp ${round(g.centerY)}, delta ${round(delta)}`,
        );
      }
    }

    (["gapBefore", "gapAfter"] as const).forEach((key) => {
      const a = n[key];
      const b = g[key];
      if (a === null || b === null) {
        if (a !== b && sameWrapping) {
          out.push(`${n.what}: ${key} native ${a}, gcp ${b} (content in the same line only in one of them)`);
        }
        return;
      }
      const delta = b - a;
      if (Math.abs(delta) > STRICT) {
        out.push(`${n.what}: ${key} native ${round(a)}, gcp ${round(b)}, delta ${round(delta)}`);
      }
    });
  });

  if (sameWrapping) {
    const delta = gcp.height - native.height;
    if (Math.abs(delta) > STRICT) {
      out.push(
        `height of the stage (our control changed the height of a line): native ${round(native.height)}, gcp ${round(gcp.height)}, delta ${round(delta)}`,
      );
    }
  }

  return out;
}

test.describe("position: gcp-css checkbox / radio against native", () => {
  for (const state of STATES) {
    test(`level 2, untouched native: centre, gaps, line height (${state})`, async ({ page }, testInfo) => {
      await open(page);
      await setState(page, state);
      await compareAll(page, testInfo, diffLoose);
    });
  }
});
