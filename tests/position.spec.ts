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
 * How to run: "xx test" (browsers of this machine) or "xx test-ci" (docker, the same as the github action).
 * Never "npx playwright test" directly: playwright.sh makes sure the pages are served. Details: PLAN.md.
 */
import { test, expect, type Page, type TestInfo } from "@playwright/test";

type Rect = { what: string; x: number; y: number; w: number; h: number };

type Control = {
  what: string;
  centerY: number;
  // distance from the margin box of the control to the content before / after it in the same line, null: none
  gapBefore: number | null;
  gapAfter: number | null;
};

type Measurement = { rects: Rect[]; controls: Control[]; textLines: number; height: number };

type State = "enabled" | "disabled" | "checked";

const STATES: State[] = ["enabled", "disabled", "checked"];

// px. Subpixel layout differs by fractions, real differences are 1px or more
const STRICT = 0.5;
// level 2: controls of different height can't be centered better than within one pixel
const CENTER = 1;

const round = (n: number) => Math.round(n * 100) / 100;

async function open(page: Page) {
  // nothing from outside of our server: the page has to render the same with and without the network
  const baseURL = test.info().project.use.baseURL!;
  const origin = new URL(baseURL).origin;
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url.startsWith(origin)) {
      return route.continue();
    }
    return route.abort();
  });

  await page.goto("compare.html?test");

  await expect(page.locator('[data-testid$="-native"]').first()).toBeVisible();
}

// "case-1", "case-2"... in the order of the page
async function caseIds(page: Page) {
  const ids = await page.locator('[data-testid$="-native"]').evaluateAll((stages) => {
    return stages.map((s) => (s as HTMLElement).dataset.testid!.replace(/-native$/, ""));
  });

  expect(ids.length, "compare.html has no cases").toBeGreaterThan(0);

  return ids;
}

async function title(page: Page, id: string) {
  const text = await page.getByTestId(id).locator("h3").textContent();
  return `${id}: ${text}`;
}

async function setState(page: Page, state: State) {
  await page.evaluate((state) => {
    document.querySelectorAll<HTMLInputElement>(".stage input").forEach((input) => {
      input.disabled = state === "disabled";
      // radios of one group: the last one stays checked, the same in both columns
      input.checked = state === "checked";
    });
  }, state);
}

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

async function measure(page: Page, testid: string): Promise<Measurement> {
  return page.getByTestId(testid).evaluate((stage) => {
    const origin = stage.getBoundingClientRect();
    const rel = (what: string, r: DOMRect) => ({
      what,
      x: r.left - origin.left,
      y: r.top - origin.top,
      w: r.width,
      h: r.height,
    });

    // rects: everything. leafs: text lines and controls in the order of the document (what sits in a line)
    const rects = [rel("stage", origin)];
    const leafs: { rect: DOMRect; input?: HTMLInputElement; what: string }[] = [];
    let textLines = 0;
    let no = 0;

    const walker = document.createTreeWalker(stage, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    const range = document.createRange();

    while (walker.nextNode()) {
      const node = walker.currentNode;
      no += 1;

      if (node instanceof Element) {
        const what = `#${no} <${node.tagName.toLowerCase()}>`;
        const rect = node.getBoundingClientRect();
        rects.push(rel(what, rect));
        if (node instanceof HTMLInputElement) {
          leafs.push({ rect, input: node, what });
        }
        continue;
      }

      const text = (node.nodeValue || "").trim();
      if (text) {
        range.selectNodeContents(node);
        Array.from(range.getClientRects()).forEach((rect, line) => {
          // collapsed whitespace at the beginning / end of a text node gives empty rects
          if (rect.width > 0) {
            const what = `#${no} text "${text.slice(0, 24)}" part ${line}`;
            rects.push(rel(what, rect));
            leafs.push({ rect, what });
            textLines += 1;
          }
        });
      }
    }

    const sameLine = (a: DOMRect, b: DOMRect) => a.top < b.bottom && b.top < a.bottom;

    const controls = leafs.flatMap((leaf, i) => {
      if (!leaf.input) {
        return [];
      }
      const style = getComputedStyle(leaf.input);
      const left = leaf.rect.left - parseFloat(style.marginLeft);
      const right = leaf.rect.right + parseFloat(style.marginRight);
      const before = leafs[i - 1];
      const after = leafs[i + 1];

      return [
        {
          what: leaf.what,
          centerY: leaf.rect.top + leaf.rect.height / 2 - origin.top,
          gapBefore: before && sameLine(before.rect, leaf.rect) ? left - before.rect.right : null,
          gapAfter: after && sameLine(after.rect, leaf.rect) ? after.rect.left - right : null,
        },
      ];
    });

    return { rects, controls, textLines, height: origin.height };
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

async function compareAll(page: Page, testInfo: TestInfo, diff: (native: Measurement, gcp: Measurement) => string[]) {
  const ids = await caseIds(page);

  for (const id of ids) {
    const name = await title(page, id);

    await test.step(name, async () => {
      const native = await measure(page, `${id}-native`);
      const gcp = await measure(page, `${id}-gcp`);
      const differences = diff(native, gcp);

      if (differences.length) {
        const screenshot = await page.getByTestId(id).screenshot();
        await testInfo.attach(`${id}.png`, { body: screenshot, contentType: "image/png" });
      }

      expect.soft(differences, `${name}\n${differences.join("\n")}\n`).toEqual([]);
    });
  }
}

test.describe("position: gcp-css checkbox / radio against native", () => {
  for (const state of STATES) {
    test(`level 1, the same box: every rect equals native (${state})`, async ({ page }, testInfo) => {
      await open(page);
      await setState(page, state);
      await copyBoxToNative(page);
      await compareAll(page, testInfo, diffStrict);
    });

    test(`level 2, untouched native: centre, gaps, line height (${state})`, async ({ page }, testInfo) => {
      await open(page);
      await setState(page, state);
      await compareAll(page, testInfo, diffLoose);
    });
  }
});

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
