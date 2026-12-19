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
 *   # this file, all browsers of playwright.config.ts (now: chromium only)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts
 *
 *   # this file, all browsers, headed mode (browser windows visible)
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts --headed
 *
 *   # this file in debug mode (playwright inspector), one browser
 *
 *   NODE_OPTIONS="" /bin/bash playwright.sh tests/behaviour.spec.ts --project chromium --debug
 *
 * All files at once: "xx test" prints the commands. Docker, the same as the github action: "xx test-ci".
 */
import { test, expect, type Page, type Locator } from "@playwright/test";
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

/*
  Scroll to the middle of the window before a click. Playwright scrolls only as much as needed, then the element
  can end up under the sticky bar at the top of compare.html (seen in WebKit: "<div class="bar"> intercepts
  pointer events").
*/
async function toCenter(locator: Locator) {
  await locator.evaluate((el) => el.scrollIntoView({ block: "center" }));
}

// the same script of clicks and keys for one stage, returns what happened after every action
async function play(page: Page, testid: string) {
  const stage = page.getByTestId(testid);
  const out: string[] = [];

  const record = async (action: string) => {
    const state = await snapshot(page, testid);
    out.push(`${action} -> ${state}`);
  };

  // force only for a disabled control: without it playwright waits until it gets enabled = never.
  // The click lands on the page, the browser decides what it does: the same in both columns.
  // Not for the others: force skips the actionability checks (scrolling into view, stable).
  const inputs = await stage.locator("input").count();
  for (let i = 0; i < inputs; i += 1) {
    const input = stage.locator("input").nth(i);
    const disabled = await input.isDisabled();
    await toCenter(input);
    await input.click({ force: disabled, timeout: 5000 });
    await record(`click input ${i}`);
  }

  const labels = await stage.locator("label").count();
  for (let i = 0; i < labels; i += 1) {
    const label = stage.locator("label").nth(i);
    // playwright treats a label of a disabled control as disabled too
    const disabled = await label.evaluate((l) => Boolean((l as HTMLLabelElement).control?.matches(":disabled")));
    await toCenter(label);
    await label.click({ force: disabled, timeout: 5000 });
    await record(`click label ${i}`);
  }

  if (inputs) {
    await stage.locator("input").first().focus();
    await record("focus input 0");

    /*
      Space only while the focus is in this stage: after Tab / Shift+Tab it can be in another case
      (tab order differs per browser: Firefox, Safari on macOS...), Space would change the state of that case
      before it is played and the two columns would start from different states.
    */
    const focusInStage = () => stage.evaluate((el) => el.contains(document.activeElement));
    for (const key of ["Space", "ArrowDown", "ArrowDown", "ArrowUp", "Tab", "Shift+Tab", "Space"]) {
      if (key === "Space") {
        const inside = await focusInStage();
        if (!inside) {
          await record(`${key} skipped, focus outside of the stage`);
          continue;
        }
      }
      await page.keyboard.press(key);
      await record(key);
    }
  }

  return out;
}

test.describe("behaviour: gcp-css checkbox / radio against native", () => {
  test("the same clicks and keys give the same checked state and focus", async ({ page }) => {
    // all cases in one test, every one of them played twice: more than the default 30s
    test.setTimeout(60_000);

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
