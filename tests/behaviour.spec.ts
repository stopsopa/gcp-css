/**
 * Behaviour of the gcp-css checkbox / radio compared with the NATIVE control.
 *
 * Why this file exists:
 *   The look must not change how the control reacts. The same script of clicks and keys is played on the native
 *   stage and on the gcp stage of every case of compare.html: the "checked:" log of the page and the focused
 *   control must be the same after every action.
 *   The whole idea (no expected values, native against gcp, cases from compare.html): top of position.spec.ts.
 *
 * How to run (never "npx playwright test" directly: playwright.sh makes sure the pages are served):
 *
 *   # this file, all browsers (chromium, firefox, webkit)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts
 *
 *   # this file, all browsers, headed mode (browser windows visible)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts --headed
 *
 *   # single test in debug mode (playwright inspector): one browser, title of the test in -g
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts --project chromium -g "the same clicks and keys give the same checked state and focus" --debug
 *
 * All files at once: "xx test" prints the commands. Docker, the same as the github action: "xx test-ci".
 */
import { test, expect, type Page } from "@playwright/test";
import { open, caseIds, title } from "./lib.ts";

/**
 * State of one stage after an action: "checked: 1 0" log of the page + which of its controls has focus (-1: none).
 */
async function snapshot(page: Page, testid: string) {
  return page.getByTestId(testid).evaluate((stage) => {
    const inputs = Array.from(stage.querySelectorAll("input"));
    const log = stage.parentElement!.querySelector("output")!.textContent;
    return `${log}, focus: ${inputs.indexOf(document.activeElement as HTMLInputElement)}`;
  });
}

// the same script of clicks and keys for one stage, returns what happened after every action
async function play(page: Page, testid: string) {
  const stage = page.getByTestId(testid);
  const out: string[] = [];

  const record = async (action: string) => {
    const state = await snapshot(page, testid);
    out.push(`${action} -> ${state}`);
  };

  const inputs = await stage.locator("input").count();
  for (let i = 0; i < inputs; i += 1) {
    await stage.locator("input").nth(i).click();
    await record(`click input ${i}`);
  }

  const labels = await stage.locator("label").count();
  for (let i = 0; i < labels; i += 1) {
    await stage.locator("label").nth(i).click();
    await record(`click label ${i}`);
  }

  if (inputs) {
    await stage.locator("input").first().focus();
    await record("focus input 0");

    // no Space after Tab: focus may be in the next stage then, and it would change the state of another case
    for (const key of ["Space", "ArrowDown", "ArrowDown", "ArrowUp", "Tab", "Shift+Tab", "Space"]) {
      await page.keyboard.press(key);
      await record(key);
    }
  }

  return out;
}

test.describe("behaviour: gcp-css checkbox / radio against native", () => {
  test("the same clicks and keys give the same checked state and focus", async ({ page }) => {
    await open(page);

    const ids = await caseIds(page);

    for (const id of ids) {
      const name = await title(page, id);

      await test.step(name, async () => {
        const native = await play(page, `${id}-native`);
        const gcp = await play(page, `${id}-gcp`);

        expect.soft(gcp, name).toEqual(native);
      });
    }
  });
});
