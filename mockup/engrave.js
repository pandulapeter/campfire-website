#!/usr/bin/env node
// Engraves the sheet music of the walkthrough's Amazing Grace as the app does, with the abc2svg of the app's repository
// and the header lines the app puts in front of a tune (see engrave.js at the root, which does the same for the home
// page's example), once for every transposition the walkthrough offers, into campfire-staves.js. Run it after
// extract.py: node mockup/engrave.js [../Campfire]
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const here = __dirname;
const resources = path.join(path.resolve(process.argv[2] || path.join(here, "../../Campfire")), "libs/abc/implementation/src/jvmSharedMain/resources");
const width = 460;
const data = fs.readFileSync(path.join(here, "campfire-data.js"), "utf8");
const song = JSON.parse(data.slice(data.indexOf("{"), data.lastIndexOf(";"))).songs.amazingGrace;
const tune = song.match(/\{start_of_abc\}\n([\s\S]*?)\n\{end_of_abc\}/)[1];

function render(transposition) {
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
	return output.split("\0").map(function (svg) {
		var height = svg.match(/viewBox="0 0 [\d.]+ ([\d.]+)"/)[1];
		var body = svg.slice(svg.indexOf(">", svg.indexOf("viewBox")) + 1, svg.lastIndexOf("</svg>"))
			.replace(/<style>[\s\S]*?<\/style>\n?/g, "")
			.replace(/xlink:href/g, "href")
			.replace(/ class="(stroke|bW|bthW|slW|sW)"/g, function (_, name) {
				return ' fill="none" stroke="currentColor"' + (name === "bW" ? ' stroke-width="1"' : name === "bthW" ? ' stroke-width="3"' : "");
			})
			.replace(/ class="f\d+ (gch|lyr)"/g, ' class="$1"')
			.replace(/[^\x00-\x7f]/g, function (c) { return "&#x" + c.charCodeAt(0).toString(16) + ";"; })
			.trim();
		return body && '<svg viewBox="0 0 ' + width + " " + Number(height) + '">\n' + body + "\n</svg>";
	}).filter(Boolean).join("\n");
}

var staves = {};
for (var t = -11; t <= 11; t++) staves[t] = render(t);
fs.writeFileSync(path.join(here, "campfire-staves.js"), "// Written by engrave.js: Amazing Grace's staves, by how many semitones the walkthrough transposes it.\nvar CAMPFIRE_STAVES = " + JSON.stringify(staves) + ";\n");
console.log("Engraved mockup/campfire-staves.js, " + Object.keys(staves).length + " transpositions, " + fs.statSync(path.join(here, "campfire-staves.js")).size + " bytes.");
