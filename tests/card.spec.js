// The Christmas setlist's card in the hero: in December only, once a channel serves 6.1.0, until it is closed.
import { test, expect, open } from "./site.js";

const serve = async (page, versions, date = "2026-12-17T12:00:00") => {
	await page.clock.setFixedTime(new Date(date));
	const body = Object.fromEntries(Object.entries(versions).map(([channel, version]) => [channel, { version }]));
	await page.route("**/latest/versions.json", route => route.fulfill({ json: body }));
	const answered = page.waitForResponse("**/latest/versions.json");
	await open(page, "/");
	await answered;
	await page.waitForTimeout(2000);
	return page.locator("#christmas-card");
};

for (const version of ["6.1.0", "6.1.1", "6.10.0", "7.0.0"]) test(`the card shows once a channel serves ${version}`, async ({ page }) => {
	await expect(await serve(page, { android: "6.0.0", linux: version })).toBeVisible();
});

for (const version of ["6.0.0", "6.0.9", "5.9.0"]) test(`the card stays hidden while every channel serves ${version}`, async ({ page }) => {
	await expect(await serve(page, { android: version, web: version })).toBeHidden();
	await expect(page.locator('.platforms [data-platform="android"] .version bdi')).toHaveText(version);
});

test("the card stays hidden outside December", async ({ page }) => {
	await expect(await serve(page, { web: "6.1.0" }, "2027-01-02T12:00:00")).toBeHidden();
});

test("the card closes and stays closed", async ({ page }) => {
	const card = await serve(page, { web: "6.1.0" });
	const height = await card.evaluate(element => element.offsetHeight);
	expect(height).toBeGreaterThan(100);
	await card.getByRole("button").click();
	await expect(card).toBeHidden();
	await page.reload();
	await page.waitForTimeout(2000);
	await expect(card).toBeHidden();
});

test("the card does not push down the page of a visitor already past it", async ({ page }) => {
	await page.addInitScript(() => addEventListener("load", () => scrollTo({ top: 3000, behavior: "instant" })));
	const card = await serve(page, { web: "6.1.0" });
	expect(await page.evaluate(() => scrollY)).toBeGreaterThan(2000);
	await expect(card).toBeHidden();
});

test("the card opens at once, then slows into place", async ({ page }) => {
	await page.addInitScript(() => {
		window.heights = [];
		(function watch() {
			const card = document.getElementById("christmas-card");
			if (card && !card.hidden) window.heights.push(card.offsetHeight);
			requestAnimationFrame(watch);
		})();
	});
	await serve(page, { web: "6.1.0" });
	const heights = await page.evaluate(() => window.heights);
	const full = heights.at(-1);
	expect(heights[0]).toBeLessThan(full / 2);
	expect(heights.filter(height => height > full / 2 && height < full).length).toBeGreaterThan(heights.filter(height => height <= full / 2).length);
});
