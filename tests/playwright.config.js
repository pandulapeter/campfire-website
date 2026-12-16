import { defineConfig } from "@playwright/test";

// On a computer of one's own the tests run in Chromium, one at a time, to leave the machine usable. GitHub runs them in
// WebKit, the engine of Safari, as well. CHROMIUM is the path of a Chromium to use instead of Playwright's own.
const ci = !!process.env.CI;
const launchOptions = process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {};

export default defineConfig({
	testDir: ".",
	timeout: 120_000,
	workers: ci ? 2 : 1,
	fullyParallel: true,
	forbidOnly: ci,
	retries: ci ? 1 : 0,
	reporter: ci ? [["github"], ["list"], ["html", { open: "never" }]] : "list",
	use: { baseURL: "http://127.0.0.1:8765", screenshot: "only-on-failure" },
	webServer: { command: "node server.js", url: "http://127.0.0.1:8765/", reuseExistingServer: false },
	projects: [
		{ name: "chromium", use: { browserName: "chromium", launchOptions } },
		...(ci || process.env.WEBKIT ? [{ name: "webkit", use: { browserName: "webkit" }, grepInvert: /@chromium/ }] : []),
	],
});
