/**
 * Configuration of the playwright tests (tests/*.spec.ts).
 *
 * Don't call playwright directly, use playwright.sh ("xx test") or playwright-docker.sh ("xx test-ci"):
 * they make sure the pages are served (server.sh) before the tests start. That is why there is no
 * "webServer" here: the server is one thing shared by a human ("xx server"), the local run and the docker run.
 *
 * BASE_URL: where the pages are. Default is the server of "xx server". In docker mode it points to the host.
 */
import { defineConfig, devices } from "@playwright/test";

const ci = Boolean(process.env.CI);

export default defineConfig({
  testDir: "tests",
  fullyParallel: true,
  forbidOnly: ci,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:4286",
    // wide enough for the two columns of compare.html to hold every case without unexpected wrapping
    viewport: { width: 1600, height: 900 },
  },
  /*
    Only chromium for now. Firefox and WebKit put the baseline of the NATIVE checkbox / radio 1px (Firefox) and
    2px (WebKit) above its bottom edge, Chromium at the bottom edge: one vertical-align of gcp-css can't match
    all three, so position tests can't pass in all of them without per-engine css. Behaviour tests pass in all three.
    To see the differences: uncomment them below and run NODE_OPTIONS="" /bin/bash playwright.sh --project firefox
  */
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1600, height: 900 } } },
    // { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1600, height: 900 } } },
    // { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1600, height: 900 } } },
  ],
});
