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

// The version each channel serves, under its button in the download section, from the one file the site's own workflow
// keeps current. Only that file is ever asked for: the apps ask for the files beside it, under latest/<platform>/, and
// those are counted as launches. A channel the file does not name, or a file that does not come, keeps its line hidden;
// the line's room is kept either way, so the buttons never change size.
(function () {
	var lines = document.querySelectorAll(".platforms [data-platform] .version");
	if (!lines.length || !window.fetch) return;
	fetch("/latest/versions.json", { cache: "no-cache" })
		.then(function (response) { return response.ok ? response.json() : {}; })
		.then(function (versions) {
			lines.forEach(function (line) {
				var entry = versions[line.closest("[data-platform]").getAttribute("data-platform")];
				var version = entry && typeof entry.version === "string" ? entry.version.trim() : "";
				if (!/^[\w.+-]+$/.test(version)) return;
				line.querySelector("bdi").textContent = version;
				line.classList.add("shown");
			});
		})
		.catch(function () {});
})();
