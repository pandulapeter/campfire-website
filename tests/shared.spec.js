// The links to the files the site offers itself: the readable address leads to the landing page, and the file is there.
import { test, expect } from "./site.js";

test("the Christmas setlist's address leads to its link and its file", async ({ page, request }) => {
	await page.goto("/christmas/");
	await page.waitForURL("**/s/#2.site.setlist.christmas-2026.*");
	await expect(page.locator("#title")).toHaveText("Christmas by the Campfire");
	await expect(page.locator(".choice").first()).toBeVisible();
	const file = await request.get(await page.locator(".download").evaluate(link => link.href));
	expect(file.status()).toBe(200);
	expect((await file.body()).subarray(0, 2).toString()).toBe("PK");
});
