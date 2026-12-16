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
