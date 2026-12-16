#!/usr/bin/env node
// Engraves the sheet music of the tour's Amazing Grace as the app does, with the abc2svg of the app's repository
// and the header lines the app puts in front of a tune (AbcRendererImpl.kt), once for every transposition the tour
// offers and for every width of column the tour sets it in, into assets/tour-staves.js. abc2svg runs only in the app,
// so the page swaps between these. As in the app (NotationPlacement), the staff is engraved for the width of the column
// it is in, in units of the text size, so that a wider column has more measures in a system, and a larger text fewer: the
// page takes the engraving nearest to its column's width and fills the column with it. A system
// whose measures need more room than that is drawn smaller to fit. The page holds several engravings at once, so none may
// rely on an id: the stave lines abc2svg defines once and refers to are written out in every system. It ends by listing
// the music symbols the staves use, which assets/fonts/abc2svg_music.woff2 has to hold (see the README). Run it after
// tour-extract.py: node tour-engrave.js [../Campfire]
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const here = __dirname;
const resources = path.join(path.resolve(process.argv[2] || path.join(here, "../Campfire")), "libs/abc/implementation/src/jvmSharedMain/resources");
// The staffWidths of tour.js, the first keyed by the transposition alone, the others "transposition@width". The app's
// widest column is 560 units, and its narrowest 384, but for a page narrower than that at its text size.
const widths = [460, 560, 368, 288, 230];
const data = fs.readFileSync(path.join(here, "assets/tour-data.js"), "utf8");
const song = JSON.parse(data.slice(data.indexOf("{"), data.lastIndexOf(";"))).songs.amazingGrace;
const tune = song.match(/\{start_of_abc\}\n([\s\S]*?)\n\{end_of_abc\}/)[1];

function render(transposition, width) {
	var context = { hostLoadModule: function (name) { return /^[a-z0-9]+-1\.js$/.test(name) ? fs.readFileSync(path.join(resources, "abc2svg", name), "utf8") : null; } };
	vm.createContext(context);
	vm.runInContext(fs.readFileSync(path.join(resources, "campfire-abc-host.js"), "utf8"), context);
	vm.runInContext(fs.readFileSync(path.join(resources, "abc2svg/abc2svg-1.js"), "utf8"), context);
	context.hostRenderInput = function () {
		return ["%%pagewidth " + width + "px", "%%leftmargin 0", "%%rightmargin 0", "%%gchordfont sans-serif-Bold 16 class=gch",
			"%%annotationfont sans-serif 16", "%%vocalfont sans-serif 17.6 class=lyr", "%%transpose " + transposition, ""].join("\n") + tune;
	};
	var output = vm.runInContext("campfireRender()", context);
	if (output.charAt(0) === "\0") throw new Error(output.slice(1));
	var lines = {};
	return output.split("\0").map(function (svg) {
		var height = svg.match(/viewBox="0 0 [\d.]+ ([\d.]+)"/)[1];
		var body = svg.slice(svg.indexOf(">", svg.indexOf("viewBox")) + 1, svg.lastIndexOf("</svg>"))
			.replace(/<style>[\s\S]*?<\/style>\n?/g, "")
			.replace(/<rect class="campfire-note"[^>]*>\n?/g, "") // the boxes the app lights the note being heard with
			.replace(/xlink:href/g, "href")
			.replace(/ class="(stroke|bW|bthW|slW|sW)"/g, function (_, name) {
				return ' fill="none" stroke="currentColor"' + (name === "bW" ? ' stroke-width="1"' : name === "bthW" ? ' stroke-width="3"' : "");
			})
			.replace(/ class="f\d+ (gch|lyr)"/g, ' class="$1"')
			.replace(/[^\x00-\x7f]/g, function (c) { return "&#x" + c.charCodeAt(0).toString(16) + ";"; })
			.replace(/<defs>\n?<path id="(\w+)"([^>]*?)\/>\n?<\/defs>\n?/g, function (_, id, attributes) { lines[id] = attributes; return ""; })
			.replace(/<use x="([^"]*)" y="([^"]*)" href="#(\w+)"\/>/g, function (_, x, y, id) { return '<path transform="translate(' + Number(x) + "," + Number(y) + ')"' + lines[id] + "/>"; })
			.trim();
		if (/ id=|href=/.test(body)) throw new Error("An engraving still relies on an id: " + body.match(/<[^>]*(?: id=|href=)[^>]*>/)[0]);
		// The stave lines end 2 units before the page does.
		var fitted = Math.max.apply(null, [width].concat((body.match(/ d="m0 0h[\d.]+/g) || []).map(function (line) { return Number((parseFloat(line.slice(9)) + 2).toFixed(1)); })));
		return body && '<svg viewBox="0 0 ' + fitted + " " + Number(height) + '">\n' + body + "\n</svg>";
	}).filter(Boolean).join("\n");
}

var staves = {};
for (var t = -11; t <= 11; t++) widths.forEach(function (width, i) { staves[i ? t + "@" + width : t] = render(t, width); });
fs.writeFileSync(path.join(here, "assets/tour-staves.js"), "// Written by tour-engrave.js: Amazing Grace's staves, by how many semitones the tour transposes it and for how wide a column.\nvar CAMPFIRE_STAVES = " + JSON.stringify(staves) + ";\n");
var symbols = {};
Object.keys(staves).forEach(function (key) {
	staves[key].replace(/<text(?! class)[^>]*>([^<]*)</g, function (_, text) { text.replace(/&#x(\w+);/g, function (_, code) { symbols["U+" + code.toUpperCase()] = true; }); });
});
console.log("Engraved assets/tour-staves.js, " + Object.keys(staves).length + " engravings, " + fs.statSync(path.join(here, "assets/tour-staves.js")).size + " bytes, with the music symbols " + Object.keys(symbols).sort().join(","));
