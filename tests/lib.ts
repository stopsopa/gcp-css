/**
 * Shared part of the tests which compare the gcp-css checkbox / radio with the NATIVE control on compare.html.
 *
 * Why this file exists:
 *   Every kind of comparison has its own spec file, so it can be run and debugged alone:
 *     position.spec.ts          level 1 "the same box" (strict)
 *     position-level2.spec.ts   level 2 "untouched native"
 *     behaviour.spec.ts         the same clicks and keys
 *   All of them open the same page, find the same cases and measure the stages in the same way: that lives here.
 *   The whole idea (no expected numbers, native against gcp) is described at the top of position.spec.ts.
 *
 * Not a spec file on purpose (no ".spec." in the name): playwright does not run it, spec files import it.
 */
import { test, expect, type Page, type TestInfo } from "@playwright/test";

export type Rect = { what: string; x: number; y: number; w: number; h: number };

export type Control = {
  what: string;
  centerY: number;
  // distance from the margin box of the control to the content before / after it in the same line, null: none
  gapBefore: number | null;
  gapAfter: number | null;
};

export type Measurement = { rects: Rect[]; controls: Control[]; textLines: number; height: number };

export type State = "enabled" | "disabled" | "checked";

export const STATES: State[] = ["enabled", "disabled", "checked"];

// px. Subpixel layout differs by fractions, real differences are 1px or more
export const STRICT = 0.5;

export const round = (n: number) => Math.round(n * 100) / 100;

export async function open(page: Page) {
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
export async function caseIds(page: Page) {
  const ids = await page.locator('[data-testid$="-native"]').evaluateAll((stages) => {
    return stages.map((s) => (s as HTMLElement).dataset.testid!.replace(/-native$/, ""));
  });

  expect(ids.length, "compare.html has no cases").toBeGreaterThan(0);

  return ids;
}

export async function title(page: Page, id: string) {
  const text = await page.getByTestId(id).locator("h3").textContent();
  return `${id}: ${text}`;
}

export async function setState(page: Page, state: State) {
  await page.evaluate((state) => {
    document.querySelectorAll<HTMLInputElement>(".stage input").forEach((input) => {
      input.disabled = state === "disabled";
      // radios of one group: the last one stays checked, the same in both columns
      input.checked = state === "checked";
    });
  }, state);
}

export async function measure(page: Page, testid: string): Promise<Measurement> {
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

export async function compareAll(
  page: Page,
  testInfo: TestInfo,
  diff: (native: Measurement, gcp: Measurement) => string[],
) {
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
