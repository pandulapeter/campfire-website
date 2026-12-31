// The version each visitor is offered first: the store of a phone or a tablet, or the web app and then the computer's
// own version. iPadOS presents itself as a Mac, and Chrome on a large Android tablet as Linux.
import { test, expect, open } from "./site.js";

const chrome = system => `Mozilla/5.0 (${system}) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36`;
const safari = system => `Mozilla/5.0 (${system}) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/604.1`;
const play = "https://play.google.com/store/apps/details?id=com.pandulapeter.campfire";
const apple = "https://apps.apple.com/app/id6815160850";
for (const [device, userAgent, touch, first, native] of [
	["an Android phone", chrome("Linux; Android 16; Pixel 9"), true, play, play],
	["a large Android tablet", chrome("X11; Linux x86_64"), true, play, play],
	["an iPhone", safari("iPhone; CPU iPhone OS 26_0 like Mac OS X"), true, apple, apple],
	["an iPad", safari("Macintosh; Intel Mac OS X 10_15_7"), true, apple, apple],
	["a Mac", safari("Macintosh; Intel Mac OS X 10_15_7"), false, "app/", apple],
	["a Windows computer", chrome("Windows NT 10.0; Win64; x64"), false, "app/", "https://apps.microsoft.com/detail/9MSR62F288M1"],
	["a Linux computer", chrome("X11; Linux x86_64"), false, "app/", "https://github.com/pandulapeter/campfire/releases/latest"],
	["an unknown system", chrome("X11; CrOS x86_64 14541.0.0"), false, "app/", "#download"],
]) {
	test.describe(() => {
		test.use({ userAgent, viewport: { width: 1180, height: 820 }, hasTouch: touch, isMobile: touch });
		test(`${device} is offered its own version @chromium`, async ({ page }) => {
			// An iPad has five touch points; Chromium's stand-in for a touch screen has one.
			if (touch) await page.addInitScript(() => Object.defineProperty(navigator, "maxTouchPoints", { value: 5 }));
			await open(page, "/");
			const buttons = page.locator(".hero .actions .button:visible");
			await expect(buttons).toHaveCount(2);
			expect(await buttons.first().getAttribute("href")).toBe(first);
			expect(await page.locator(".hero .actions .button[data-native]:visible").getAttribute("href")).toBe(native);
		});
	});
}
