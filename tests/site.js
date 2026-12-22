// What the tests share: the pages, the languages, the windows, and a page that takes note of everything that goes wrong.
import { test as base, expect } from "@playwright/test";

export const languages = ["en", "cs", "de", "el", "es", "fa", "fr", "he", "hu", "it", "nl", "pl", "pt", "ro", "sk", "uk"];
export const pages = ["", "support/", "support/add-songs/", "support/chord-sheet/", "support/change-key/", "support/hands-free/", "support/practice-track/", "support/share-setlist/", "support/sync-devices/", "support/backing-tracks/", "support/backing-format/", "support/song-format/", "privacy/"];
// The pages that are only in some languages.
const guides = ["en", "de", "es", "pt"];
const limited = { "support/add-songs/": guides, "support/chord-sheet/": guides, "support/change-key/": guides, "support/hands-free/": guides, "support/practice-track/": guides, "support/share-setlist/": guides, "support/sync-devices/": guides };
export const pagesIn = language => pages.filter(page => (limited[page] ?? languages).includes(language));
export const address = (language, page = "") => "/" + (language === "en" ? "" : language + "/") + page;

const touch = { hasTouch: true, isMobile: true };
export const windows = {
	"small phone": { viewport: { width: 360, height: 600 }, ...touch },
	"phone": { viewport: { width: 416, height: 629 }, ...touch },
	"phone held sideways": { viewport: { width: 844, height: 390 }, ...touch },
	"unfolded phone": { viewport: { width: 932, height: 580 }, ...touch },
	"tablet": { viewport: { width: 820, height: 1180 }, ...touch },
	"tablet held sideways": { viewport: { width: 1180, height: 820 }, ...touch },
	"desktop": { viewport: { width: 1440, height: 900 } },
};

export const test = base.extend({
	// Script errors and requests that fail, on the site itself: nothing is asked of any other host. Of latest/, where the
	// app's builds are, the site may only ever ask for the list of versions.
	problems: [async ({ page, baseURL }, use) => {
		const problems = [];
		page.on("pageerror", error => problems.push("script error: " + error.message));
		page.on("response", response => { if (response.status() >= 400) problems.push(response.status() + " " + response.url()); });
		page.on("request", request => {
			const path = new URL(request.url()).pathname;
			if (path.startsWith("/latest/") && path !== "/latest/versions.json") problems.push("asked for " + path);
		});
		await page.route(url => url.protocol.startsWith("http") && url.origin !== baseURL, route => route.abort());
		await use(problems);
		expect(problems).toEqual([]);
	}, { auto: true }],
});

export async function open(page, url) {
	await page.goto(url);
	await page.waitForFunction(() => document.readyState === "complete" && !document.documentElement.classList.contains("booting"));
	await page.evaluate(() => document.fonts.ready.then(() => {}));
}
export { expect };
