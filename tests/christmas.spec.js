// The Christmas setlist's band under the hero: from December 1 to 27 only, and never with its words under the tour's device.
import { test, expect, open, windows } from "./site.js";

const visit = async (page, url = "/", date = "2026-12-17T12:00:00") => {
	await page.clock.setFixedTime(new Date(date));
	await open(page, url);
	return page.locator("#christmas-band");
};

for (const date of ["2026-11-30T23:59:00", "2026-12-28T00:00:00", "2027-01-02T12:00:00"]) test(`the band stays hidden on ${date}, and its paintings are not downloaded`, async ({ page }) => {
	const paintings = [];
	page.on("request", request => { if (request.url().includes("/assets/christmas-")) paintings.push(request.url()); });
	await expect(await visit(page, "/", date)).toBeHidden();
	expect(paintings).toEqual([]);
});

for (const date of ["2026-12-01T00:00:00", "2026-12-27T23:59:00"]) test(`the band is shown on ${date}`, async ({ page }) => {
	await expect(await visit(page, "/", date)).toBeVisible();
});

for (const name of Object.keys(windows)) test.describe(name, () => {
	test.use(windows[name]);
	for (const url of ["/", "/de/", "/he/", "/uk/"]) test(`the band's words are never covered at ${url}`, async ({ page }) => {
		const band = await visit(page, url);
		await expect(band).toBeVisible();
		const end = await band.evaluate(element => element.getBoundingClientRect().bottom + scrollY);
		for (let top = 0; top < end; top += 60) {
			await page.evaluate(top => scrollTo({ top, behavior: "instant" }), top);
			await page.waitForTimeout(50);
			expect(await page.evaluate(() => {
				const device = document.getElementById("device").getBoundingClientRect();
				if (getComputedStyle(document.getElementById("device")).visibility === "hidden") return [];
				return [...document.querySelectorAll("#christmas-band :is(h2, p, a)")].filter(element => {
					const range = document.createRange();
					range.selectNodeContents(element);
					const words = element.matches("a") ? element.getBoundingClientRect() : range.getBoundingClientRect();
					return device.width && device.left < words.right && device.right > words.left && device.top < words.bottom && device.bottom > words.top;
				}).map(element => element.textContent);
			}), `${top}px down`).toEqual([]);
		}
	});

	test("the page does not move as the band is shown @chromium", async ({ page }) => {
		await page.addInitScript(() => {
			window.shifted = 0;
			new PerformanceObserver(list => list.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.shifted += entry.value; })).observe({ type: "layout-shift", buffered: true });
		});
		await visit(page);
		await page.waitForTimeout(1500);
		expect(await page.evaluate(() => window.shifted)).toBeLessThan(0.1);
	});
});
