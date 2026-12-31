// The zips the site offers itself: every short address in shared.json leads to its long link, and the file is there.
import fs from "node:fs";
import path from "node:path";
import { test, expect } from "./site.js";

const shared = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, "../shared.json"), "utf8"));
for (const [address, { link }] of Object.entries(shared)) {
	test(`/${address}/ leads to its link and its file`, async ({ page, request }) => {
		const target = new URL(link);
		await page.goto(`/${address}/`);
		await page.waitForURL(url => url.pathname === target.pathname && url.hash === target.hash);
		await expect(page.locator("#title")).toHaveText(decodeURIComponent(target.hash.split(".").pop()));
		const file = await request.get(await page.locator(".download").evaluate(link => link.href));
		expect(file.status()).toBe(200);
		expect((await file.body()).subarray(0, 2).toString()).toBe("PK");
	});
}

// Android's Open in the app button: the campfire:// form in a browser, and the https form in the browser inside
// another app, where Facebook's ?fbclid=… would end up in a campfire:// payload.
const payload = "2.site.setlist.christmas.Christmas%20by%20the%20Campfire";
const chrome = "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";
for (const [browser, userAgent, start] of [
	["a browser", chrome, `intent://s/${payload}#Intent;scheme=campfire;`],
	["Facebook's browser", chrome.replace("Chrome/", "Version/4.0 Chrome/") + " [FB_IAB/FB4A;FBAV/540.0.0.0.0;]", `intent://campfire-songbook.com/s/#${payload}#Intent;scheme=https;`],
]) {
	test.describe(() => {
		test.use({ userAgent });
		test(`the app's button on Android in ${browser}`, async ({ page }) => {
			await page.goto(`/s/#${payload}`);
			const href = await page.locator(".choice.main").getAttribute("href");
			expect(href.startsWith(start + "package=com.pandulapeter.campfire;S.browser_fallback_url=")).toBe(true);
			await expect(page.locator(".fallback")).toHaveText("Not installed? Get it on Google Play. Campfire opens the link once it’s installed.");
		});
	});
}
