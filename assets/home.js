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
