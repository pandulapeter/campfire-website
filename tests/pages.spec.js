// Every page in every language: it fits the window, nothing fails, and its text is in the app's fonts.
import { test, expect, languages, pages, address, open } from "./site.js";

for (const language of languages) {
	test(`${language}: the pages fit narrow and wide windows`, async ({ page }) => {
		for (const name of [...pages, ...(language === "en" ? ["s/", "404.html"] : [])]) {
			await page.setViewportSize({ width: 320, height: 640 });
			await open(page, address(language, name));
			for (const width of [320, 390, 768, 861, 1280]) {
				await page.setViewportSize({ width, height: 800 });
				await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), { message: `/${name} at ${width} px is wider than the window by` }).toBeLessThanOrEqual(0);
			}
		}
	});

	// The sources in the tour's import chapter stand for things from outside the app, and are in other fonts on purpose.
	test(`${language}: no text falls back to a font of the system @chromium`, async ({ page }) => {
		const client = await page.context().newCDPSession(page), fallen = new Set();
		for (const name of pages) {
			await open(page, address(language, name));
			await page.evaluate(async () => {
				document.querySelectorAll(".layer").forEach(el => el.classList.add("on"));
				document.querySelectorAll(".panel").forEach(el => { el.hidden = false; });
				document.querySelectorAll("details").forEach(el => { el.open = true; });
				const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
				while (walker.nextNode()) {
					const el = walker.currentNode.parentElement;
					if (walker.currentNode.data.trim() && !el.closest("script, style, template, noscript, .src-win")) el.setAttribute("data-text", "");
				}
				await new Promise(done => setTimeout(done, 300));
				await document.fonts.ready;
			});
			await client.send("DOM.enable"); await client.send("CSS.enable");
			const { root } = await client.send("DOM.getDocument", { depth: 0 });
			const { nodeIds } = await client.send("DOM.querySelectorAll", { nodeId: root.nodeId, selector: "[data-text]" });
			for (const nodeId of nodeIds) {
				const { fonts } = await client.send("CSS.getPlatformFontsForNode", { nodeId }).catch(() => ({ fonts: [] }));
				const other = fonts.filter(font => !font.isCustomFont).map(font => font.familyName);
				if (!other.length) continue;
				const { outerHTML } = await client.send("DOM.getOuterHTML", { nodeId });
				fallen.add(`/${name}: ${other.join(", ")} in ${outerHTML.slice(0, 120)}`);
			}
		}
		expect([...fallen]).toEqual([]);
	});
}

test("a language picked at the end of the home page opens it at its end", async ({ page }) => {
	const left = () => page.evaluate(() => document.documentElement.scrollHeight - innerHeight - scrollY);
	await page.setViewportSize({ width: 1440, height: 900 });
	await open(page, "/");
	await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
	await expect.poll(left).toBeLessThan(2);
	// Clicked by script, as Playwright's own click may scroll the page first.
	await page.locator(".legal a[hreflang=de]").evaluate(link => link.click());
	await page.waitForURL("**/de/");
	await page.waitForFunction(() => document.readyState === "complete" && !document.documentElement.classList.contains("booting"));
	await page.evaluate(() => document.fonts.ready.then(() => {}));
	// A font that arrives last may still add a few pixels.
	expect(await left()).toBeLessThan(30);
});
