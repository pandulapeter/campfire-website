// The Christmas setlist's card at the bottom of the window: in December only, once a channel serves 6.1.0, until it is closed.
import { test, expect, open, windows } from "./site.js";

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

// The score Google gives for how much a page jumps about, as in tour.spec.js, wherever the visitor is as the card opens.
for (const name of Object.keys(windows)) test.describe(name, () => {
	test.use(windows[name]);
	for (const scrolled of [0, 0.25, 0.5, 1]) test(`the card floats in the bottom middle without moving the page, ${scrolled} windows down @chromium`, async ({ page }) => {
		await page.addInitScript(scrolled => {
			window.shifted = 0;
			new PerformanceObserver(list => list.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.shifted += entry.value; })).observe({ type: "layout-shift", buffered: true });
			addEventListener("load", () => scrollTo({ top: innerHeight * scrolled, behavior: "instant" }));
		}, scrolled);
		const card = await serve(page, { web: "6.1.0" });
		await expect(card).toBeVisible();
		await page.waitForTimeout(1000);
		const { box, width, height } = await card.evaluate(element => ({ box: element.getBoundingClientRect().toJSON(), width: document.documentElement.clientWidth, height: innerHeight }));
		expect(Math.abs((box.left + box.right) / 2 - width / 2)).toBeLessThan(1);
		expect(height - box.bottom).toBeCloseTo(16, 0);
		expect(box.left).toBeGreaterThanOrEqual(16);
		expect(box.top).toBeGreaterThan(0);
		expect(await page.evaluate(() => window.shifted)).toBeLessThan(0.1);
	});
});
