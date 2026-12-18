// The home page's hero and download section. The tour between them is tour.js.

// A screenshot that is not there yet keeps its place, striped and named after the file it waits for, so the page can
// be laid out before the screenshots are taken.
function watchScreenshot(img) {
	var screen = img.closest(".screen");
	function missing() {
		screen.classList.add("missing");
		screen.dataset.file = (img.currentSrc || img.src).split("?")[0].split("/").pop();
	}
	img.addEventListener("error", missing);
	img.addEventListener("load", function () { screen.classList.remove("missing"); });
	if (img.complete && img.getAttribute("src") && img.naturalWidth === 0) missing();
}
document.querySelectorAll(".stage .screen img").forEach(watchScreenshot);

// The version each channel serves, from the one file the site's own workflow keeps current. Only that file is ever asked
// for, and once: the apps ask for the files beside it, under latest/<platform>/, and those are counted as launches. A
// channel whose version is missing or makes no sense is left out, and a file that does not come leaves out all of them.
var channelVersions = !window.fetch ? Promise.resolve({}) : fetch("/latest/versions.json", { cache: "no-cache" })
	.then(function (response) { return response.ok ? response.json() : {}; })
	.then(function (channels) {
		var versions = {};
		Object.keys(channels).forEach(function (channel) {
			var entry = channels[channel];
			var version = entry && typeof entry.version === "string" ? entry.version.trim() : "";
			if (/^[\w.+-]+$/.test(version)) versions[channel] = version;
		});
		return versions;
	})
	.catch(function () { return {}; });

// Each version goes under its channel's button in the download section. The line of a channel left out stays hidden; its
// room is kept either way, so the buttons never change size.
channelVersions.then(function (versions) {
	document.querySelectorAll(".platforms [data-platform] .version").forEach(function (line) {
		var version = versions[line.closest("[data-platform]").getAttribute("data-platform")];
		if (!version) return;
		line.querySelector("bdi").textContent = version;
		line.classList.add("shown");
	});
});

// The Christmas setlist's card, floating at the bottom of the window, shown in December only, as the app's card is, once any channel serves a
// version that has it, until it is closed.
(function () {
	var card = document.getElementById("christmas-card");
	var since = [6, 1, 0];
	if (!card || new Date().getMonth() !== 11) return;
	try { if (localStorage.getItem("christmas-card-closed")) return; } catch (e) {}

	function recentEnough(version) {
		var parts = version.split(".").map(function (part) { return parseInt(part, 10) || 0; });
		for (var i = 0; i < since.length; i++) {
			if ((parts[i] || 0) !== since[i]) return (parts[i] || 0) > since[i];
		}
		return true;
	}

	// The card fades as it slides up from the bottom of the window, or back down.
	function animate(opening, done) {
		if (!card.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { done(); return; }
		var frames = [{ opacity: 0, transform: "translateY(32px)" }, { opacity: 1, transform: "none" }];
		if (!opening) frames.reverse();
		card.animate(frames, { duration: opening ? 320 : 180, easing: "cubic-bezier(.2, 0, 0, 1)" }).onfinish = done;
	}

	channelVersions.then(function (versions) {
		if (!Object.keys(versions).some(function (channel) { return recentEnough(versions[channel]); })) return;
		// Once the page has settled, so that its coming in is seen.
		setTimeout(function () {
			card.hidden = false;
			animate(true, function () {});
		}, 1000);
		card.querySelector("button").onclick = function () {
			this.onclick = null;
			card.style.pointerEvents = "none";
			try { localStorage.setItem("christmas-card-closed", "1"); } catch (e) {}
			animate(false, function () { card.hidden = true; });
		};
	});
})();
