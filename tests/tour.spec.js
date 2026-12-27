// The home page's tour, in the windows it has a layout of its own for: in every chapter and tab the device is whole and
// in the middle of its place, and what is laid over it stays where it belongs.
import { test, expect, windows, address, open } from "./site.js";

const chapters = ["import", "read", "editor", "tools", "backing", "share"];

const goTo = (page, key) => page.evaluate(key => {
	const chapter = document.querySelector(`[data-key="${key}"]`), dock = chapter.querySelector(".dock");
	const narrow = matchMedia("(max-width: 860px), (max-height: 500px)").matches;
	scrollTo({ top: scrollY + (narrow ? dock.getBoundingClientRect().top - 110 : chapter.getBoundingClientRect().top - 108), behavior: "instant" });
}, key);

// What is wrong with how the tour stands: an empty list, once everything has settled.
const faults = (page, key) => page.evaluate(key => {
	const faults = [], box = el => el.getBoundingClientRect(), narrow = matchMedia("(max-width: 860px), (max-height: 500px)").matches;
	const together = el => {
		const r = box(el), tv = el.dataset.tv === "1" && el.querySelector(":scope > .tv"), t = tv ? box(tv) : r;
		const [left, top, right, bottom] = [Math.min(r.left, t.left), Math.min(r.top, t.top), Math.max(r.right, t.right), Math.max(r.bottom, t.bottom)];
		return { left, top, right, bottom, width: right - left, height: bottom - top };
	};
	// With a television, the device and it are one picture.
	const device = document.getElementById("device"), shown = together(device), screen = box(document.getElementById("screen"));
	const active = document.querySelector(".chapter.active");
	if (active.dataset.key !== key) faults.push(`the chapter being read is ${active.dataset.key}`);
	const within = (what, inner, outer, slack = 2) => {
		if (inner.left < outer.left - slack || inner.right > outer.right + slack || inner.top < outer.top - slack || inner.bottom > outer.bottom + slack) faults.push(`${what} sticks out: ${[inner.left, inner.top, inner.right, inner.bottom].map(Math.round)} of ${[outer.left, outer.top, outer.right, outer.bottom].map(Math.round)}`);
	};
	const centered = (what, inner, outer, by = 0) => {
		const off = (inner.top + inner.bottom - outer.top - outer.bottom) / 2 + by;
		if (Math.abs(off) > 2) faults.push(`${what} is ${Math.round(off)} px off the middle`);
	};
	if (shown.width < 80 || shown.height < 80) faults.push(`the device is ${Math.round(shown.width)} by ${Math.round(shown.height)} px`);
	// Beside the text the device is the hero's, in its frame; on a narrow window there is no room for one.
	if ((device.dataset.bare === "1") !== narrow) faults.push(narrow ? "the device has a frame" : "the device has no frame");
	if (narrow) {
		if (!active.contains(device)) faults.push("the device is not in the chapter being read");
		document.querySelectorAll(".dock").forEach(dock => {
			const el = dock.querySelector(".device"), name = `the device of ${dock.closest(".chapter").dataset.key}`;
			if (!el) { faults.push(`${name} is missing`); return; }
			within(name, together(el), box(dock)); centered(name, together(el), box(dock));
		});
	} else {
		const room = { left: 0, right: innerWidth, top: box(document.querySelector(".site-header")).bottom, bottom: innerHeight };
		const base = device.dataset.shape === "laptop" && device.dataset.bare !== "1" ? 7 : 0;
		within("the device", shown, room); centered("the device", shown, room, base);
	}
	const ring = document.getElementById("ring");
	if (ring.classList.contains("on") && !ring.classList.contains("out")) within("the ring", box(ring), screen, 8);
	const card = document.querySelector(".src.on:not(.fly):not(.drag):not(.under) .src-win");
	if (card && narrow) {
		if (box(card).top < box(active.querySelector("h2")).bottom) faults.push("the source covers the chapter's heading");
		if (box(card).bottom > screen.bottom + 2) faults.push("the source sticks out under the screen");
	}
	const wide = document.documentElement.scrollWidth - document.documentElement.clientWidth;
	if (wide > 0) faults.push(`the page is ${wide} px wider than the window`);
	return faults;
}, key);

for (const [name, options] of Object.entries(windows)) {
	test.describe(name, () => {
		test.use(options);
		for (const language of ["en", "he"]) {
			test(`${language}: every tab shows its device whole and in the middle`, async ({ page }) => {
				await open(page, address(language));
				for (const key of chapters) {
					await goTo(page, key);
					await expect.poll(() => faults(page, key), { message: `on arriving at ${key}` }).toEqual([]);
					for (const tab of await page.locator(`[data-tabs="${key}"] [data-tab]`).evaluateAll(tabs => tabs.map(tab => tab.dataset.tab))) {
						// The last chapter lists its tabs as headings in a wide window, so the click is not a visitor's.
						await page.evaluate(([key, tab]) => document.querySelector(`[data-tabs="${key}"] [data-tab="${tab}"]`).click(), [key, tab]);
						await expect(page.locator(`[data-key="${key}"]`)).toHaveAttribute("data-tab", tab);
						await expect.poll(() => faults(page, key), { message: `${key}, ${tab}` }).toEqual([]);
					}
				}
				// On the way back the chapters hold the copies the device left behind.
				for (const key of [...chapters].reverse()) {
					await goTo(page, key);
					await expect.poll(() => faults(page, key), { message: `back at ${key}` }).toEqual([]);
				}
			});
		}
	});
}

test.describe("folding", () => {
	test.use(windows.phone);
	test("the device fits each window a phone is folded and turned into", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "editor");
		const size = () => page.evaluate(() => { const r = document.getElementById("device").getBoundingClientRect(); return [r.width, r.height].map(Math.round).join(" by "); });
		await expect.poll(() => faults(page, "editor")).toEqual([]);
		const first = await size();
		for (const name of ["unfolded phone", "phone", "phone held sideways", "tablet", "unfolded phone", "phone"]) {
			await page.setViewportSize(windows[name].viewport);
			await expect.poll(() => faults(page, "editor"), { message: name }).toEqual([]);
		}
		await expect.poll(size).toBe(first);
	});
});

test.describe("text size", () => {
	test.use(windows["small phone"]);
	test("the sheet music and the grid stay within their room at every size", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "read");
		await expect.poll(() => faults(page, "read")).toEqual([]);
		for (let size = 0; size < 4; size++) {
			if (size) await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="size+"]').click());
			// How far anything drawn reaches past the right edge of its system, in the system's own units.
			const over = await page.evaluate(() => [...document.querySelectorAll("#sv-staff svg")].map(svg => Math.round(Math.max(...[...svg.querySelectorAll("path, use")].map(el => {
				const b = el.getBBox(), m = svg.getScreenCTM().inverse().multiply(el.getScreenCTM());
				return (b.x + b.width) * m.a + m.e;
			})) - svg.viewBox.baseVal.width)));
			// The page is laid out again on the next frame. Its columns cut off whatever is wider than they are.
			await expect.poll(() => page.evaluate(() => {
				const grid = document.querySelector("#device .sv-cols .ap-grid"), width = el => parseFloat(getComputedStyle(el).width);
				return Math.max(0, Math.round(width(grid.firstChild) - width(grid)));
			}), { message: `the grid at size ${size}` }).toBe(0);
			expect(over.length).toBeGreaterThan(1);
			expect(Math.max(...over), `at size ${size}: ${over}`).toBeLessThanOrEqual(0);
		}
	});
});

test.describe("text size", () => {
	test.use(windows.desktop);
	test("the size chosen is its own chapter's alone", async ({ page }) => {
		await open(page, "/");
		// How large the sheet music is drawn, 1 being the size of the app's usual text.
		const scale = () => page.evaluate(() => {
			const svg = document.querySelector("#sv-staff svg"), dp = document.getElementById("sv").clientWidth / parseFloat(getComputedStyle(document.getElementById("screen")).getPropertyValue("--logical"));
			return parseFloat(getComputedStyle(svg).width) / dp / svg.viewBox.baseVal.width;
		});
		await goTo(page, "read");
		await expect.poll(() => faults(page, "read")).toEqual([]);
		for (let size = 1; size < 4; size++) await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="size+"]').click());
		await expect.poll(scale).toBeGreaterThan(1.6);
		await goTo(page, "tools");
		await expect.poll(scale).toBeLessThan(1.2);
		await goTo(page, "read");
		await expect.poll(scale).toBeGreaterThan(1.6);
	});
});

test.describe("on a phone", () => {
	test.use(windows.phone);
	test("a single wide column is filled by the sheet music", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "read");
		await expect.poll(() => faults(page, "read")).toEqual([]);
		for (let size = 0; size < 3; size++) await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="size+"]').click());
		await expect.poll(() => page.evaluate(() => {
			const width = id => document.getElementById(id).clientWidth;
			return width("sv-staff") / width("sv-cols") > 0.98;
		})).toBe(true);
	});
	test("every tab about sharing is on the same screen", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "share");
		await expect.poll(() => faults(page, "share")).toEqual([]);
		const size = () => page.evaluate(() => { const r = document.getElementById("device").getBoundingClientRect(); return [r.width, r.height].map(Math.round).join(" by "); });
		const first = await size();
		for (const tab of ["link", "pdf", "setlist"]) {
			await page.evaluate(tab => document.querySelector(`[data-tabs="share"] [data-tab="${tab}"]`).click(), tab);
			await expect.poll(size, { message: tab }).toBe(first);
		}
	});
	test("a song being imported is set smaller where the screen is low", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "import");
		await expect.poll(() => page.evaluate(() => { const cols = document.getElementById("im-cols"); return cols && getComputedStyle(cols).getPropertyValue("--ts"); }), { timeout: 15_000 }).toBe("0.8");
	});
});

test.describe("on a desktop", () => {
	test.use(windows.desktop);
	test("an imported song fills its page evenly, its sections whole", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "import");
		for (const tab of ["doc", "web", "clip", "cho"]) {
			await page.evaluate(tab => { document.getElementById("im").innerHTML = ""; document.querySelector(`[data-tabs="import"] [data-tab="${tab}"]`).click(); }, tab);
			await expect.poll(() => page.evaluate(() => {
				const columns = [...document.querySelectorAll("#im-cols.set > .im-col")];
				if (columns.length < 2) return "not set in columns";
				const room = document.getElementById("im-cols").getBoundingClientRect(), boxes = columns.map(c => c.getBoundingClientRect()), counts = columns.map(c => c.children.length);
				if (Math.max(...counts) - Math.min(...counts) > 1) return `sections shared out ${counts}`;
				if (Math.abs((boxes[0].left - room.left) - (room.right - boxes.at(-1).right)) > 3) return "not in the middle";
				const last = Math.max(...[...document.querySelectorAll("#im-cols .ap-line")].map(l => l.getBoundingClientRect().bottom));
				if (last > room.bottom + 1) return "cut off";
				return [...document.querySelectorAll("#im-cols .ap-line")].some(l => l.offsetHeight > 2.6 * parseFloat(getComputedStyle(l).fontSize) * 1.5) ? "a line wraps" : "even";
			}), { message: tab, timeout: 15_000 }).toBe("even");
		}
	});
	test("the editor shows the tracks of the style picked", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "editor");
		await page.evaluate(() => document.querySelector('[data-tabs="editor"] [data-tab="styles"]').click());
		const tracks = () => page.evaluate(() => document.querySelectorAll("#screen #ed-steps .gb-row").length);
		await expect.poll(tracks).toBe(3);
		await expect(page.locator('[data-key="editor"] [data-act="style"]')).toHaveCount(4);
		for (const [style, count] of [[0, 0], [1, 2], [3, 3]]) {
			await page.evaluate(style => document.querySelector(`[data-key="editor"] [data-act="style"][data-i="${style}"]`).click(), style);
			await expect.poll(tracks).toBe(count);
		}
	});
	test("a fast scroll back to the top lands on the hero's tablet with its screenshot in place", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "import");
		await page.waitForTimeout(800);
		// Up in a few frames, as a flick of the wheel goes, and looked at as soon as the device has landed.
		const shot = await page.evaluate(() => new Promise(done => {
			const from = scrollY, steps = 4;
			let i = 0;
			(function step() {
				scrollTo({ top: from * (1 - ++i / steps), behavior: "instant" });
				requestAnimationFrame(() => i < steps ? step() : requestAnimationFrame(() => done(getComputedStyle(document.querySelector(".hero-shot")).transform)));
			})();
		}));
		expect(shot).toMatch(/^(none|matrix\(1, 0, 0, 1, 0, 0\))$/);
	});
});

for (const name of ["small phone", "phone"]) {
	test.describe(name, () => {
		test.use(windows[name]);
		test("nothing of the song is cut off or left without its head at any size", async ({ page }) => {
			await open(page, "/");
			await goTo(page, "read");
			await expect.poll(() => faults(page, "read")).toEqual([]);
			for (let step = 0; step < 3; step++) await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="size-"]').click());
			for (let size = 0; size < 4; size++) {
				if (size) await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="size+"]').click());
				await expect.poll(() => page.evaluate(() => {
					const faults = [], cols = document.querySelector("#device .sv-cols"), box = cols.getBoundingClientRect(), step = box.width * (1 + parseFloat(getComputedStyle(cols).columnGap) / cols.clientWidth);
					cols.querySelectorAll(".sv-sec").forEach(sec => {
						const head = sec.querySelector(".ap-pill"), first = sec.querySelector(".ap-gbar, .sv-staff > svg, .tab, .ap-line");
						if (first.getBoundingClientRect().top < head.getBoundingClientRect().top) faults.push(`${head.textContent} is alone at the foot of its column`);
						sec.querySelectorAll(".ap-gbar").forEach(bar => { if (bar.getClientRects().length > 1) faults.push(`the bar "${bar.textContent}" is cut in two`); });
						sec.querySelectorAll(".ap-seg").forEach(word => { const r = word.getBoundingClientRect(); if ((r.right - box.left) % step > box.width + 2) faults.push(`"${word.textContent}" is cut off`); });
					});
					return faults;
				}), { message: `at size ${size}` }).toEqual([]);
			}
		});
		test("the editor shows what its controls change", async ({ page }) => {
			await open(page, "/");
			await goTo(page, "editor");
			for (const [tab, target] of [["parts", ".ae-intro"], ["styles", ".ae-style"]]) {
				await page.evaluate(tab => document.querySelector(`[data-tabs="editor"] [data-tab="${tab}"]`).click(), tab);
				await expect.poll(() => page.evaluate(target => {
					const r = document.querySelector("#screen .ed " + target).getBoundingClientRect(), screen = document.getElementById("screen").getBoundingClientRect();
					return r.top > screen.top && r.bottom < screen.bottom;
				}, target), { message: tab }).toBe(true);
			}
		});
	});
}

// The score Google gives for how much a page jumps about: up to 0.1 is good. Only Chromium measures it.
for (const name of ["phone", "unfolded phone", "desktop"]) {
	test.describe(name, () => {
		test.use(windows[name]);
		test("nothing jumps as the page loads and scrolls @chromium", async ({ page }) => {
			await page.addInitScript(() => {
				window.shifts = [];
				new PerformanceObserver(list => list.getEntries().forEach(entry => { if (!entry.hadRecentInput) window.shifts.push([entry.startTime, entry.value]); })).observe({ type: "layout-shift", buffered: true });
			});
			await open(page, "/");
			const worst = await page.evaluate(async () => {
				const end = () => document.documentElement.scrollHeight - innerHeight;
				for (let y = 0; y < end(); y += innerHeight * 0.6) {
					for (let step = 1; step <= 8; step++) { scrollTo({ top: y + innerHeight * 0.6 * step / 8, behavior: "instant" }); await new Promise(requestAnimationFrame); }
					await new Promise(done => setTimeout(done, 800));
				}
				let worst = 0, sum = 0, first = -Infinity, last = -Infinity;
				for (const [time, value] of window.shifts) {
					if (time - last > 1000 || time - first > 5000) { sum = 0; first = time; }
					last = time; sum += value; worst = Math.max(worst, sum);
				}
				return worst;
			});
			expect(worst).toBeLessThan(0.1);
		});
	});
}

// Beside the text one screen gives way to the next as the page is scrolled, and there is always one to see.
test.describe("desktop", () => {
	test.use(windows.desktop);
	test("the device is never empty, nor its screen blown up, as the page scrolls", async ({ page }) => {
		await open(page, "/");
		const wrong = await page.evaluate(async () => {
			const screen = document.getElementById("screen"), tour = document.getElementById("tour"), wrong = [];
			const end = tour.getBoundingClientRect().bottom + scrollY;
			const shown = el => getComputedStyle(el).contentVisibility === "hidden" ? 0 : +getComputedStyle(el).opacity;
			for (let y = 0; y < end; y += 60) {
				scrollTo({ top: y, behavior: "instant" });
				await new Promise(requestAnimationFrame);
				if (!screen.querySelector(".hero-shot.gone")) continue;
				const layers = [...screen.querySelectorAll(".layer:not(.hero-shot)"), ...document.querySelectorAll(".device.ghost")];
				const seen = 1 - layers.reduce((rest, el) => rest * (1 - shown(el)), 1);
				// Nor is a phone's screen ever blown up to fill a larger one's frame.
				const large = layers.map(el => [el, el.classList.contains("ghost") ? el.querySelector(".layer") : el]).filter(([el, layer]) => shown(el) > 0.3 && parseFloat(getComputedStyle(layer).scale) > 1.4);
				if (large.length) wrong.push(`enlarged to ${large.map(([, layer]) => getComputedStyle(layer).scale)}`);
				if (seen < 0.9) { const { key, tab } = document.querySelector(".chapter.active").dataset; wrong.push(`${key}/${tab}: ${seen.toFixed(2)}`); }
			}
			return wrong;
		});
		expect(wrong).toEqual([]);
	});

	// A tab can bring another device, so only a scroll slow enough to see it shows the tabs on its way.
	test("a fast scroll leaves out the tabs it passes, and a slow one shows each", async ({ page }) => {
		await open(page, "/");
		const pass = speed => page.evaluate(async speed => {
			const chapter = document.querySelector('[data-key="read"]'), wait = ms => new Promise(done => setTimeout(done, ms));
			const from = scrollY + chapter.getBoundingClientRect().top - 108, way = innerHeight * 1.15;
			scrollTo({ top: from, behavior: "instant" });
			await wait(1200);
			const seen = [chapter.dataset.tab], watch = new MutationObserver(() => { if (seen.at(-1) !== chapter.dataset.tab) seen.push(chapter.dataset.tab); });
			watch.observe(chapter, { attributeFilter: ["data-tab"] });
			const start = performance.now();
			for (let gone = 0; gone < way;) {
				await new Promise(requestAnimationFrame);
				gone = Math.min(way, Math.max(0, performance.now() - start) * speed);
				scrollTo({ top: from + gone, behavior: "instant" });
			}
			await wait(400);
			watch.disconnect();
			return seen;
		}, speed);
		expect(await pass(3)).toEqual(["size", "audience"]);
		expect(await pass(0.4)).toEqual(["size", "draw", "audience"]);
	});

	// A busy machine draws the smooth scroll to a clicked tab in a few late frames.
	test("a clicked tab stays on show while the page stutters on its way to it", async ({ page }) => {
		await open(page, "/");
		await goTo(page, "read");
		await expect(page.locator('[data-key="read"]')).toHaveClass(/active/);
		const seen = await page.evaluate(() => new Promise(done => {
			const chapter = document.querySelector('[data-key="read"]'), seen = [], jump = window.scrollTo.bind(window);
			new MutationObserver(() => { if (seen.at(-1) !== chapter.dataset.tab) seen.push(chapter.dataset.tab); }).observe(chapter, { attributeFilter: ["data-tab"] });
			window.scrollTo = ({ top }) => {
				const from = scrollY, steps = 5;
				let i = 0;
				(function step() {
					jump({ top: from + (top - from) * ++i / steps, behavior: "instant" });
					if (i < steps) setTimeout(() => requestAnimationFrame(() => { const end = performance.now() + 220; while (performance.now() < end); step(); }), 0);
					else setTimeout(() => done(seen), 1500);
				})();
			};
			document.querySelector('[data-tabs="read"] [data-tab="audience"]').click();
		}));
		expect(seen).toEqual(["audience"]);
	});
});

test.describe("keyboard", () => {
	test.use(windows.desktop);
	for (const [language, next, previous] of [["en", "ArrowRight", "ArrowLeft"], ["he", "ArrowLeft", "ArrowRight"]]) {
		test(`${language}: the arrows, Home, and End pick a chapter's tabs`, async ({ page }) => {
			await open(page, address(language));
			await goTo(page, "tools");
			await expect(page.locator('[data-key="tools"]')).toHaveClass(/active/);
			await page.locator('[data-tabs="tools"] [data-tab="chords"]').focus();
			for (const [key, tab] of [[next, "scales"], [previous, "chords"], [previous, "tuner"], ["Home", "chords"], ["End", "tuner"]]) {
				await page.keyboard.press(key);
				const button = page.locator(`[data-tabs="tools"] [data-tab="${tab}"]`);
				await expect(button).toBeFocused();
				await expect(button).toHaveAttribute("aria-selected", "true");
				await expect(page.locator('[data-tabs="tools"] [tabindex="0"]')).toHaveCount(1);
			}
			// Every tab with a text of its own names it, and every row of tabs has a name.
			expect(await page.evaluate(() => [...document.querySelectorAll(".chapter .panel")].filter(panel => document.querySelector(`[aria-controls="${panel.id}"]`)?.id !== panel.getAttribute("aria-labelledby")).length)).toBe(0);
			expect(await page.evaluate(() => [...document.querySelectorAll("[role=tablist]")].filter(row => !document.getElementById(row.getAttribute("aria-labelledby"))).length)).toBe(0);
		});
	}
});

// The chapter on playing: what is drawn stays on its words, and the audience's screen follows the player's page.
for (const name of ["small phone", "tablet held sideways", "desktop"]) {
	test.describe(name, () => {
		test.use(windows[name]);
		// Where the strokes are, in the loupe's line and in the device's: under the letters of the words they are on.
		const strays = page => page.evaluate(() => {
			const faults = [], text = line => [...line.querySelectorAll(".dr-words, .ap-seg > span")].map(el => el.firstChild);
			for (const line of document.querySelectorAll("#dr-line, #device .ap-line.drawn")) {
				const letters = [];
				text(line).forEach(node => { for (let i = 0; i < node.length; i++) { const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + 1); letters.push([node.data[i], r.getClientRects()[0]]); } });
				const all = letters.map(l => l[0]).join("");
				for (const [words, kind] of [["grace", "pen"], ["sweet the sound", "highlighter"]]) {
					const stroke = line.querySelector(`.dr-strokes.${kind} path`);
					if (!stroke) { faults.push(`${kind} is missing in ${line.className}`); continue; }
					const s = stroke.getBoundingClientRect(), at = all.indexOf(words), rects = letters.slice(at, at + words.length).map(l => l[1]).filter(Boolean);
					const left = Math.min(...rects.map(r => r.left)), right = Math.max(...rects.map(r => r.right)), top = Math.min(...rects.map(r => r.top)), bottom = Math.max(...rects.map(r => r.bottom)), em = rects[0].height;
					if (Math.abs(s.left - left) > em || Math.abs(s.right - right) > em || s.top < top - em || s.bottom > bottom + em || s.bottom < top) faults.push(`${kind} is off its words in ${line.className}`);
				}
				const page = document.getElementById("screen").getBoundingClientRect(), r = line.getBoundingClientRect();
				if (line.classList.contains("drawn") && (r.left < page.left || r.right > page.right || r.top < page.top || r.bottom > page.bottom)) faults.push("the line drawn on is out of sight");
			}
			return faults;
		});
		test("strokes stay on their words at every text size, and undo takes them back", async ({ page }) => {
			await open(page, "/");
			await goTo(page, "read");
			await expect(page.locator('[data-key="read"]')).toHaveClass(/active/);
			const press = act => page.evaluate(act => document.querySelector(`[data-key="read"] [data-act="${act}"]`).click(), act);
			await page.evaluate(() => document.querySelector('[data-tabs="read"] [data-tab="draw"]').click());
			await expect(page.locator('[data-key="read"]')).toHaveAttribute("data-tab", "draw");
			for (let size = 0; size < 4; size++) {
				if (size) await press("size+");
				await expect.poll(() => strays(page), { message: `at size ${size}` }).toEqual([]);
			}
			await expect(page.locator("#said")).toContainText(name === "small phone" ? "160%" : "200%");
			await expect(page.locator('[data-key="read"] [data-act="size+"]')).toHaveAttribute("aria-disabled", "true");
			// In another window the words wrap elsewhere, and the strokes go with them. Beside the text, a new size takes the
			// visitor to the chapter's start, and so to its first tab.
			if (name === "small phone") {
				const size = page.viewportSize();
				for (const width of [size.width + 80, size.width]) {
					await page.setViewportSize({ width, height: size.height });
					await expect.poll(() => strays(page), { message: `at ${width}` }).toEqual([]);
				}
			}
			// A stroke along the line, in the highlighter's color.
			await press("highlighter");
			await page.locator("#dr-line").scrollIntoViewIfNeeded();
			const box = await page.locator(".dr-words").boundingBox();
			await page.mouse.move(box.x + 4, box.y + 14); await page.mouse.down();
			for (let step = 1; step <= 10; step++) await page.mouse.move(box.x + 4 + step * 12, box.y + 14);
			await page.mouse.up();
			for (const line of ["#dr-line", "#device .ap-line.drawn"]) await expect(page.locator(`${line} .highlighter path`)).toHaveCount(2);
			for (let left = 2; left >= 0; left--) {
				await press("undo");
				for (const line of ["#dr-line", "#device .ap-line.drawn"]) await expect(page.locator(`${line} .dr-strokes path`)).toHaveCount(left);
			}
			await expect(page.locator('[data-key="read"] [data-act="undo"]')).toHaveAttribute("aria-disabled", "true");
		});
		test("the audience's screen shows the words of the player's page, whole", async ({ page }) => {
			await open(page, "/");
			await goTo(page, "read");
			await expect(page.locator('[data-key="read"]')).toHaveClass(/active/);
			await page.evaluate(() => document.querySelector('[data-tabs="read"] [data-tab="audience"]').click());
			const shown = () => page.evaluate(() => {
				const face = document.querySelector("#device .tv-face").getBoundingClientRect(), lines = [...document.querySelectorAll("#device .tv-words p")];
				const cut = lines.filter(p => { const r = document.createRange(); r.selectNodeContents(p); const b = r.getBoundingClientRect(); return b.left < face.left || b.right > face.right || b.top < face.top || b.bottom > face.bottom; }).length;
				return { said: document.getElementById("lv-page").textContent, lines: lines.map(p => p.textContent), cut };
			});
			await expect.poll(async () => (await shown()).lines[0]).toBe("Amazing grace, how sweet the sound");
			const pages = +(await shown()).said.match(/(\d+)$/)[1], all = [];
			expect(pages).toBeGreaterThan(1);
			for (let at = 1; at <= pages; at++) {
				await expect.poll(async () => { const now = await shown(); return [now.said, now.cut, now.lines.length > 0 && !all.includes(now.lines[0])]; }).toEqual([`Page ${at} of ${pages}`, 0, true]);
				all.push(...(await shown()).lines);
				await page.evaluate(() => document.querySelector('[data-key="read"] [data-act="page+"]').click());
			}
			expect(all.length).toBe(16);
			await expect(page.locator("#said")).toHaveText(`Page 1 of ${pages}`);
			// Another chapter's device has no television.
			await goTo(page, "tools");
			await expect(page.locator("#device .tv")).toBeHidden();
		});
	});
}
