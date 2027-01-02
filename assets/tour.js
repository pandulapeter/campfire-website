// The home page's tour. The screens in its device are HTML stand-ins of the app, laid out as the app lays them out and
// drawn from tour-data.js, tour-words.js, tour-staves.js, and tour-ui.js.

var scriptAddress = document.currentScript.src;

// The link the Share song screen shows, as a QR code and in full: Amazing Grace, shared from the app.
var SHARE_LINK = "https://campfire-songbook.com/s/#1.song.2bkjvq4xlc4nwwcp.thzqrsbms6ugsj9a111ot.s2fdrd1g0qlpq5bk0whdvtd9o.Amazing%20Grace";

// A small QR code encoder: byte mode, error correction level M, versions 1 to 10, mask 0.
function qrMatrix(text) {
	var bytes = Array.from(new TextEncoder().encode(text));
	var ECC = [0, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26], BLOCKS = [0, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5];
	function rawModules(v) { var r = (16 * v + 128) * v + 64; if (v >= 2) { var n = Math.floor(v / 7) + 2; r -= (25 * n - 10) * n - 55; if (v >= 7) r -= 36; } return r; }
	function dataCodewords(v) { return Math.floor(rawModules(v) / 8) - ECC[v] * BLOCKS[v]; }
	var ver = 1;
	while (ver <= 10 && 4 + (ver < 10 ? 8 : 16) + bytes.length * 8 > dataCodewords(ver) * 8) ver++;
	if (ver > 10) throw new Error("Too long for a version 10 code");
	var bits = [];
	function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
	put(4, 4); put(bytes.length, ver < 10 ? 8 : 16); bytes.forEach(function (b) { put(b, 8); });
	var cap = dataCodewords(ver) * 8;
	put(0, Math.min(4, cap - bits.length));
	put(0, (8 - bits.length % 8) % 8);
	for (var pad = 0xEC; bits.length < cap; pad ^= 0xEC ^ 0x11) put(pad, 8);
	var data = [];
	for (var i = 0; i < bits.length; i += 8) { var b = 0; for (var j = 0; j < 8; j++) b = (b << 1) | bits[i + j]; data.push(b); }
	function mul(x, y) { var z = 0; for (var i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11D); z ^= ((y >>> i) & 1) * x; } return z; }
	function divisor(deg) { var r = []; for (var i = 0; i < deg - 1; i++) r.push(0); r.push(1); var root = 1; for (i = 0; i < deg; i++) { for (var j = 0; j < r.length; j++) { r[j] = mul(r[j], root); if (j + 1 < r.length) r[j] ^= r[j + 1]; } root = mul(root, 2); } return r; }
	function remainder(dat, div) { var r = div.map(function () { return 0; }); dat.forEach(function (b) { var f = b ^ r.shift(); r.push(0); div.forEach(function (c, i) { r[i] ^= mul(c, f); }); }); return r; }
	var nb = BLOCKS[ver], el = ECC[ver], raw = Math.floor(rawModules(ver) / 8), nShort = nb - raw % nb, shortLen = Math.floor(raw / nb), div = divisor(el), blocks = [];
	for (var k = 0, bi = 0; bi < nb; bi++) { var dat = data.slice(k, k + shortLen - el + (bi < nShort ? 0 : 1)); k += dat.length; var ecc = remainder(dat, div); if (bi < nShort) dat.push(0); blocks.push(dat.concat(ecc)); }
	var all = [];
	for (i = 0; i < blocks[0].length; i++) blocks.forEach(function (blk, j) { if (i !== shortLen - el || j >= nShort) all.push(blk[i]); });
	var size = ver * 4 + 17, m = [], fn = [];
	for (i = 0; i < size; i++) { m.push(new Array(size).fill(false)); fn.push(new Array(size).fill(false)); }
	function set(x, y, dark) { m[y][x] = dark; fn[y][x] = true; }
	for (i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
	[[3, 3], [size - 4, 3], [3, size - 4]].forEach(function (p) {
		for (var dy = -4; dy <= 4; dy++) for (var dx = -4; dx <= 4; dx++) { var d = Math.max(Math.abs(dx), Math.abs(dy)), x = p[0] + dx, y = p[1] + dy; if (x >= 0 && x < size && y >= 0 && y < size) set(x, y, d !== 2 && d !== 4); }
	});
	if (ver > 1) {
		var na = Math.floor(ver / 7) + 2, step = Math.ceil((ver * 4 + 4) / (na * 2 - 2)) * 2, pos = [6];
		for (var p = size - 7; pos.length < na; p -= step) pos.splice(1, 0, p);
		pos.forEach(function (a, ai) { pos.forEach(function (b, bj) {
			if ((ai === 0 && bj === 0) || (ai === 0 && bj === na - 1) || (ai === na - 1 && bj === 0)) return;
			for (var dy = -2; dy <= 2; dy++) for (var dx = -2; dx <= 2; dx++) set(a + dx, b + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
		}); });
	}
	var mask = 0;
	(function format() {
		var dat = (0 << 3) | mask, rem = dat; // level M is 00
		for (var i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
		var f = ((dat << 10) | rem) ^ 0x5412;
		function bit(i) { return ((f >>> i) & 1) !== 0; }
		for (i = 0; i <= 5; i++) set(8, i, bit(i));
		set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
		for (i = 9; i < 15; i++) set(14 - i, 8, bit(i));
		for (i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
		for (i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
		set(8, size - 8, true);
	}());
	if (ver >= 7) {
		var rem = ver; for (i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1F25);
		var vb = (ver << 12) | rem;
		for (i = 0; i < 18; i++) { var bt = ((vb >>> i) & 1) !== 0, a = size - 11 + i % 3, c = Math.floor(i / 3); set(a, c, bt); set(c, a, bt); }
	}
	var n = 0;
	for (var right = size - 1; right >= 1; right -= 2) {
		if (right === 6) right = 5;
		for (var vert = 0; vert < size; vert++) for (j = 0; j < 2; j++) {
			var x = right - j, up = ((right + 1) & 2) === 0, y = up ? size - 1 - vert : vert;
			if (!fn[y][x] && n < all.length * 8) { m[y][x] = ((all[n >>> 3] >>> (7 - (n & 7))) & 1) !== 0; n++; }
		}
	}
	for (y = 0; y < size; y++) for (x = 0; x < size; x++) if (!fn[y][x] && (x + y) % 2 === 0) m[y][x] = !m[y][x];
	return m;
}
function qrSVG(text) {
	var m = qrMatrix(text), s = m.length, q = 2, d = "";
	m.forEach(function (row, y) { row.forEach(function (on, x) { if (on) d += "M" + (x + q) + " " + (y + q) + "h1v1h-1z"; }); });
	return '<svg viewBox="0 0 ' + (s + 2 * q) + ' ' + (s + 2 * q) + '" shape-rendering="crispEdges" aria-hidden="true"><rect width="100%" height="100%" fill="#fff"/><path d="' + d + '" fill="#000"/></svg>';
}

(function () {
	var d = document;
	var device = d.getElementById("device"), slot = d.getElementById("device-slot"), screen = d.getElementById("screen"), col = d.getElementById("device-col");
	var chip = d.getElementById("chip"), tour = d.getElementById("tour"), after = d.getElementById("after"), heroFrame = d.getElementById("hero-frame");
	var chapters = [].slice.call(d.querySelectorAll(".chapter"));
	var byKey = {}; chapters.forEach(function (c) { byKey[c.dataset.key] = c; });
	// A narrow window, or a short one, as a phone held sideways is, shows the tour one chapter under another.
	var narrowQuery = matchMedia("(max-width: 860px), (max-height: 500px)"), reduced = matchMedia("(prefers-reduced-motion: reduce)");
	// Which app the screen is. On a large screen worked with a mouse, the devices each chapter shows it on; anywhere else,
	// a phone, a foldable, a tablet, or a small window, the visitor's own screen, as the app lays itself out there.
	var ownQuery = matchMedia("(max-width: 1199px), (pointer: coarse)"), coarse = matchMedia("(pointer: coarse)");
	// The window's width, read once for each size it has: the browser lays the page out to answer, if anything has changed.
	// While the page loads, and while the window changes, it is read every time, since the page may not fit it yet.
	var windowWidth = 0, dockW = 0, windowSettles = 0;
	function winWidth() { return windowWidth && !windowSettles ? windowWidth : (windowWidth = innerWidth); }
	function windowChanges() { dockW = 0; clearTimeout(windowSettles); windowSettles = setTimeout(function () { windowSettles = windowWidth = dockW = 0; winWidth(); dockWidth(); }, 600); }
	windowChanges(); addEventListener("resize", windowChanges); addEventListener("load", windowChanges);
	function clamp(x, a, b) { return Math.max(a, Math.min(b, x)); }
	function $(id) { return d.getElementById(id); }
	function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

	// ---------- The song: Amazing Grace, as the app's screenshot library has it (tour-data.js) ----------
	function parseSong(text) {
		var song = { meta: {}, sections: [] }, cur = null;
		text.split("\n").forEach(function (line) {
			var m = /^\{(\w+)(?::\s*(.*?))?\}$/.exec(line);
			if (m) {
				var name = m[1], value = m[2] || "";
				if (/^start_of_/.test(name)) { cur = { kind: name.slice(9), label: value, lines: [] }; song.sections.push(cur); }
				else if (/^end_of_/.test(name)) cur = null;
				else if (!cur && !(name in song.meta)) song.meta[name] = value;
				return;
			}
			if (cur) cur.lines.push(line);
		});
		return song;
	}
	var amazing = parseSong(CAMPFIRE.songs.amazingGrace), meta = amazing.meta;
	function sections(kind) { return amazing.sections.filter(function (s) { return s.kind === kind; }); }
	var verses = sections("verse").map(function (s) { return s.lines.filter(function (l) { return l.trim(); }); });
	// The grid's bars as written, the verse's four lines of four (| G . . | G7 . . | C . . | G . . | …), or a repeated
	// run such as |: G . . | D . . :| x2: each bar its beats, a dot holding the chord before.
	var gridLine = sections("grid")[0].lines.join(" ");
	// How many bars the grid's first line was written with: the song's screen draws a row for each line.
	var gridPerRow = sections("grid")[0].lines.filter(function (l) { return l.trim(); })[0].replace(/x\d+\s*$/, "").split(/[:|]+/).filter(function (b) { return b.trim(); }).length;
	var gridRepeat = +((/x(\d+)\s*$/.exec(gridLine) || [0, 1])[1]);
	var gridBars = gridLine.replace(/x\d+\s*$/, "").replace(/[:|]+/g, "|").split("|").map(function (b) { return b.trim(); }).filter(Boolean).map(function (b) { return b.split(/\s+/); });
	var songChords = [];
	function addChord(c) { if (c && c !== "." && songChords.indexOf(c) === -1) songChords.push(c); }
	gridBars.forEach(function (b) { b.forEach(addChord); });
	verses.forEach(function (v) { v.join(" ").replace(/\[([^\]]+)\]/g, function (_, c) { addChord(c); }); });
	var songKey = meta.key, songTempo = +meta.tempo, songTime = meta.time, beatsPerBar = +songTime.split("/")[0];
	// The app's own words, in the page's language (tour-words.js), and the page's words for what the tour adds around
	// the device, which the page holds in a template so that they are translated with the rest of it.
	// Where the site's assets are, from this script's own address: the pages of the other languages are a folder down.
	var ASSETS = scriptAddress.replace(/tour\.js.*$/, "");
	var UI = CAMPFIRE.ui, language = d.documentElement.lang || "en";
	function ui(key, value) { return UI[key].replace(/%1\$[sd]/, value); }
	var pluralRules = window.Intl && Intl.PluralRules ? new Intl.PluralRules(language) : { select: function (n) { return n === 1 ? "one" : "other"; } };
	function plural(key, n) { var forms = UI[key]; return (forms[pluralRules.select(n)] || forms.other).replace(/%1\$[sd]/, n); }
	var WORDS = {};
	[].forEach.call($("tour-words").content.querySelectorAll("[data-word]"), function (el) { WORDS[el.dataset.word] = el.textContent; });
	function word(name, values) { return esc(WORDS[name]).replace(/\{(\w+)\}/g, function (_, key) { return values[key]; }); }
	// "Key of G" as the app bar's chip writes it: the key in bold, the words around it small, in the language's order.
	function keyChip(key, cls) {
		var parts = UI.song_details_dock_key_short.split("%1$s");
		return (parts[0].trim() ? '<small>' + esc(parts[0].trim()) + '</small>' : '') + '<b' + (cls ? ' class="' + cls + '"' : '') + '>' + key + '</b>' + (parts[1] && parts[1].trim() ? '<small>' + esc(parts[1].trim()) + '</small>' : '');
	}
	var sharps = ["C", "C♯", "D", "D♯", "E", "F", "F♯", "G", "G♯", "A", "A♯", "B"], flats = ["C", "D♭", "D", "E♭", "E", "F", "G♭", "G", "A♭", "A", "B♭", "B"];
	var idx = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
	var offset = 0;
	function keyIndex() { return (idx[songKey.charAt(0)] + offset + 24) % 12; }
	function spell(i) { return ([5, 10, 3, 8, 1].indexOf(keyIndex()) !== -1 ? flats : sharps)[(i + 24) % 12]; }
	// A chord as the song page shows it: transposed, in the notation picked. Letters, German (H for B, B for B♭), and Latin
	// (Do, Re, Mi) name the note; Nashville numbers, Roman numerals, and Sargam count from the key's own note, so they stay
	// the same whatever the transposition. As in the app, a number's minor is a minus, a numeral's is its small letters,
	// and Sargam's komal swaras are in small letters.
	var chordNotation = "standard";
	var notations = ["standard", "german", "latin", "nashville", "roman", "sargam"].map(function (n) { return [n, word("notation-" + n)]; });
	var latinNames = { C: "Do", D: "Re", E: "Mi", F: "Fa", G: "Sol", A: "La", B: "Si" };
	var degreeNames = ["1", "♭2", "2", "♭3", "3", "4", "♯4", "5", "♭6", "6", "♭7", "7"], numeralNames = ["I", "♭II", "II", "♭III", "III", "IV", "♯IV", "V", "♭VI", "VI", "♭VII", "VII"];
	var swaraNames = ["Sa", "re", "Re", "ga", "Ga", "Ma", "Ma♯", "Pa", "dha", "Dha", "ni", "Ni"];
	// A note on its own, spelled with ♯ and ♭, as the notation names it (ChordProNotation.shownName): the numberings count
	// chords in a song, so a note, a scale, and a chord with no song around it keep their letters there.
	function named(n) { return chordNotation === "german" ? (n === "B" ? "H" : n === "B♭" ? "B" : n) : chordNotation === "latin" ? latinNames[n.charAt(0)] + n.slice(1) : n; }
	function nameOf(i) { return named(spell(i)); }
	function pitch(name) { return idx[name.charAt(0)] + (name.charAt(1) === "#" ? 1 : name.charAt(1) === "b" ? -1 : 0); }
	function tr(chord) {
		var m = /^([A-G][#b]?)(.*?)(?:\/([A-G][#b]?))?$/.exec(chord);
		// What is no chord, as an annotation in a chord's brackets, is shown as written.
		if (!m) return chord;
		var root = m[1], rest = m[2], bass = m[3], home = pitch(songKey);
		function step(name) { return (pitch(name) - home + 24) % 12; }
		function note(name) { return named(spell(pitch(name) + offset)); }
		if (chordNotation === "sargam") return swaraNames[step(root)] + rest + (bass ? "/" + swaraNames[step(bass)] : "");
		if (chordNotation === "nashville" || chordNotation === "roman") {
			var after = bass ? "/" + degreeNames[step(bass)] : "", quality = (rest.match(/^(?:min|mi|m(?!aj)|-|dim|°|ø|aug|\+)/) || [""])[0];
			rest = rest.slice(quality.length);
			var minor = /^(?:min|mi|m|-)$/.test(quality);
			if (chordNotation === "nashville") return degreeNames[step(root)] + (minor ? "-" : "") + (quality && !minor ? quality + rest : rest) + after;
			var numeral = numeralNames[step(root)];
			if (minor) return numeral.toLowerCase() + rest + after;
			if (quality === "dim" || quality === "°") return numeral.toLowerCase() + "°" + rest + after;
			if (quality === "ø") return numeral.toLowerCase() + "ø" + rest + after;
			if (quality === "aug" || quality === "+") return numeral + "+" + rest + after;
			return numeral + rest + after;
		}
		return note(root) + rest + (bass ? "/" + note(bass) : "");
	}

	// ---------- Guitar chord shapes, by the names the app's table gives each root ----------
	var ascii = ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "Ab", "A", "Bb", "B"], asciiSharp = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"], asciiFlat = ["C", "Db", "D", "Eb", "E", "F", "Gb", "G", "Ab", "A", "Bb", "B"];
	var cursorIcon = '<svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L10 19z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>';

	function keyName(k) { return k.replace(/#/g, "♯").replace(/([A-G])b/g, "$1♭"); }
	// A line of ChordPro as two lines of text, the chords over the syllables they belong to, as chord sites write songs.
	function overLyrics(line, bold) {
		var top = "", text = "";
		line.split("[").forEach(function (part, i) {
			var q = i ? part.split("]") : ["", part], chord = q[0], words = q[1] || "";
			if (chord) { while (top.length < text.length) top += " "; if (top.length > text.length) text += " ".repeat(top.length - text.length); top += chord + " "; }
			text += words;
		});
		top = top.replace(/\s+$/, "");
		if (bold) top = top.replace(/(\S+)/g, "<b>$1</b>");
		return (top ? top + "\n" : "") + text;
	}
	var risingSun = parseSong(CAMPFIRE.songs.houseOfTheRisingSun), homeOnTheRange = parseSong(CAMPFIRE.songs.homeOnTheRange);
	// A song's sung parts, each with its name and its lines, as an import shows the whole song.
	function songParts(song) {
		var n = 0;
		return song.sections.filter(function (s) { return /^(verse|chorus|bridge)$/.test(s.kind); }).map(function (s) {
			return [s.label || (s.kind === "verse" ? UI.song_editor_section_verse + " " + (++n) : UI["song_editor_section_" + s.kind] || s.kind.charAt(0).toUpperCase() + s.kind.slice(1)), s.lines.filter(function (l) { return l.trim(); })];
		});
	}
	function firstVerse(song) { return song.sections.filter(function (s) { return s.kind === "verse"; })[0].lines.filter(function (l) { return l.trim(); }); }

	// ---------- The library: the Songs screen as the app lays it out (design-system songCard, shell chrome) ----------
	// The store screenshots' library (its English songs, sorted by artist, the English filter on), less the songs the
	// tour imports, which arrive in their places.
	var imported = ["Amazing Grace", "House of the Rising Sun", "Home on the Range"].concat(CAMPFIRE.setlist.songs.map(function (s) { return s[0]; }));
	var shownSongs = CAMPFIRE.library.filter(function (s) { return imported.indexOf(s[0]) === -1; });
	// The cover of the app's demo songs is its icon, which the site has at the size the lists draw it.
	var demoCover = ASSETS + "icon-192.png";
	// A song's cover as the screenshot library has it (Amazing Grace's, as the hero shows it), else the demo songs' own.
	function coverOf(title) {
		var row = CAMPFIRE.library.filter(function (x) { return x[0] === title; })[0];
		return row && row[6] ? ASSETS + "covers/" + row[6] : demoCover;
	}
	var songCover = coverOf(meta.title);
	function byArtist(a, b) { return a[1].toLowerCase() < b[1].toLowerCase() ? -1 : a[1].toLowerCase() > b[1].toLowerCase() ? 1 : a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1; }
	function tempoText(s) { return s[3] ? ui("song_details_tempo", s[3]) + (s[4] && s[4] !== "4/4" ? " · " + s[4] : "") : ""; }
	// A tag's pill: the label outline, filled in the tag's own color (TagIcon.kt), its light or dark half by the scheme.
	function tagPill(tag) {
		var color = CAMPFIRE.tagColors[tag.toLowerCase()], fill = CAMPFIRE.icons.label_fill.paths[0].d, outline = CAMPFIRE.icons.label.paths[0].d;
		return '<span class="ls-pill"><svg class="ic" viewBox="0 0 24 24"' + (color ? ' style="--tl:' + color[0] + ';--td:' + color[1] + '"' : '') + '>' + (color ? '<path class="tagfill" d="' + fill + '"/>' : '') + '<path d="' + outline + '"/></svg>' + esc(tag) + '</span>';
	}
	function cardHTML(s, isNew) {
		var cover = !s[6] ? "" : s[6].indexOf("/") !== -1 ? s[6] : ASSETS + "covers/" + s[6];
		var h = '<div class="ls-card' + (isNew ? " new" : "") + '" data-title="' + esc(s[0]) + '"><div class="ls-top">';
		h += '<span class="ls-cover">' + (cover ? '<img src="' + cover + '" alt="" loading="lazy">' : APP.icon("album")) + '</span>';
		h += '<span class="ls-text"><b>' + esc(s[0]) + '</b><span class="ls-det">' + (s[2] ? '<em>' + keyName(s[2]) + '</em>' : '') + (s[3] ? '<span>' + APP.icon("metronome_body", "mt") + tempoText(s) + '</span>' : '') + '</span></span>' +
			'<span class="ls-act">' + APP.icon("setlists_outline") + APP.icon("more") + '</span></div><div class="ls-labels">';
		(s[5] || []).slice().sort().forEach(function (tag) { h += tagPill(tag); });
		return h + '<span class="ls-pill on">' + APP.icon("language") + 'English</span></div></div>';
	}
	function listHTML(newTitle) {
		var h = "", artist = null;
		shownSongs.forEach(function (s) {
			if (s[1] !== artist) { artist = s[1]; h += '<div class="ls-head">' + esc(artist) + '</div>'; }
			h += cardHTML(s, s[0] === newTitle);
		});
		return h;
	}
	var bottomItems = [["songs", UI.songs], ["setlists", UI.setlists], ["tools", UI.tools], ["settings", UI.settings]];
	var navItems = [["songs", UI.songs], ["setlists", UI.setlists], ["metronome_body", UI.metronome], ["tuner", UI.tuner], ["backing", UI.backing], ["chords", UI.chords], ["scales", UI.scales], ["settings", UI.settings]];
	// The rail (NavigationChromeKind.kt): every screen on it, Songs to Settings, or, where a short window has no room for
	// them all, the tools behind one Tools item, as the bar has them. The style sheet shows one set or the other.
	function railHTML(on) {
		var tools = ["metronome_body", "tuner", "backing", "chords", "scales"];
		return '<nav class="ls-rail">' + navItems.slice(0, -1).concat([["tools", UI.tools]], navItems.slice(-1)).map(function (n) {
			var cls = (n[0] === "tools" ? "grp" : tools.indexOf(n[0]) !== -1 ? "tl" : "") + (n[0] === on || (n[0] === "tools" && tools.indexOf(on) !== -1) ? " on" : "");
			return '<span' + (cls.trim() ? ' class="' + cls.trim() + '"' : '') + '><i>' + APP.icon(n[0]) + '</i>' + n[1] + '</span>';
		}).join("") + '</nav>';
	}
	var libCount = 0;
	function libHTML() {
		return '<div class="lib ls" id="lib">' + railHTML("songs") +
			'<nav class="ls-bottom">' + bottomItems.map(function (n, i) { return '<span' + (i ? '' : ' class="on"') + '><i>' + APP.icon(n[0]) + '</i>' + n[1] + '</span>'; }).join("") + '</nav>' +
			'<div class="lib-main"><div class="ls-list" id="lib-list"></div><small id="lib-count" hidden></small>' +
			'<div class="ls-bar"><span class="ls-tools">' + APP.icon("search") + APP.icon("sort") + '<span class="ls-filter">' + APP.icon("filter") + '<i></i></span></span><span class="ls-fab" id="lib-fab">' + APP.icon("add") + '</span>' +
			'<div class="nm xm-like">' + [["edit", UI.songs_create_song], ["import", UI.import_files], ["content_paste", UI.songs_paste_from_clipboard, "nm-paste"]].map(function (n) { return '<span class="xm-item"' + (n[2] ? ' id="' + n[2] + '"' : '') + '>' + APP.icon(n[0]) + n[1] + '</span>'; }).join("") + '</div></div></div>' +
			'<div class="im ae ap-song" id="im"></div></div>';
	}
	var libTouched = true;
	function libReset() {
		// The list is long, and costly to make again for nothing.
		if (!libTouched) return;
		libTouched = false;
		shownSongs = CAMPFIRE.library.filter(function (s) { return imported.indexOf(s[0]) === -1; });
		$("lib-list").innerHTML = listHTML(); $("lib-list").scrollTop = 0;
		libCount = CAMPFIRE.librarySize - imported.length; $("lib-count").textContent = libCount;
	}
	// Songs arrive in their places among their artists', and the list scrolls to the last of them, as the app shows a song
	// it imported.
	function addRows(songs) {
		songs = songs.map(function (s) {
			s = s.slice();
			if (s.length < 7) { while (s.length < 5) s.push(""); s[5] = []; s[6] = coverOf(s[0]); }
			if (s[0] === meta.title) { s[3] = meta.tempo; s[4] = meta.time; }
			if (!shownSongs.some(function (x) { return x[0] === s[0]; })) shownSongs.push(s);
			return s;
		});
		shownSongs.sort(byArtist); libTouched = true;
		var list = $("lib-list");
		list.innerHTML = listHTML(songs[songs.length - 1][0]);
		var card = list.querySelector('.ls-card.new');
		if (card) list.scrollTo({ top: Math.max(0, card.offsetTop - list.clientHeight * 0.35), behavior: reduced.matches ? "auto" : "smooth" });
		libCount += songs.length; $("lib-count").textContent = libCount;
		setTimeout(function () { if (card) { card.classList.add("settling"); card.classList.remove("new"); } }, 1800);
	}

	// ---------- The things songs come in from ----------
	function webHTML() {
		var song = "[Verse 1]\n" + verses[0].map(function (l) { return overLyrics(esc(l), true); }).join("\n");
		return '<div class="web" id="src-web"><div class="br-top browser-only"><span class="dots"><i></i><i></i><i></i></span><div class="url"><span>chords-and-tabs.example/t/john-newton/amazing-grace</span></div></div>' +
			'<div class="wp"><div class="wp-head junk" style="--rot:-2deg"><span class="wp-logo">chords-and-tabs.example</span><span class="n"></span><span class="n"></span><span class="s"></span></div>' +
			'<div class="ad leader junk" style="--rot:3deg">Ad · 970 × 90</div>' +
			'<div class="wp-main"><div><div class="crumbs junk">Home › Tabs › J › ' + esc(meta.artist) + '</div><h1 class="wp-title">AMAZING GRACE Chords (ver 3)</h1>' +
			'<div class="rating junk" style="--rot:-3deg">★★★★☆ 1,204 ratings · Difficulty: novice</div>' +
			'<div class="ad inline junk" style="--rot:5deg">Ad · Play along with video</div><pre class="wp-song">' + song + '</pre></div>' +
			'<div class="wp-side junk" style="--rot:6deg"><div class="ad box">Ad · 300 × 250</div><div class="wp-list"><b>Top tabs this week</b><i></i><i></i><i></i><i></i></div></div></div>' +
			'<div class="junk" style="--rot:-8deg"><div class="video ad late p2">Ad ▶ 0:15</div></div>' +
			'<div class="junk" style="--rot:0deg"><div class="cookie late p1">We value your privacy. We and our 847 partners use cookies.<em>Manage options</em><b>Accept all</b></div></div>' +
			'<div class="junk" style="--rot:-4deg"><div class="late p3"><div class="modal-back"></div><div class="modal"><span class="x">×</span><h4>Never miss a new tab</h4><p>The week’s most popular chords in your inbox.</p><div class="in"></div><div class="go">Subscribe</div></div></div></div></div></div>';
	}
	var sources = {
		web: { label: word("source-web"), song: [meta.title, meta.artist, meta.key], edit: { title: meta.title, artist: meta.artist, key: meta.key, parts: songParts(amazing) }, html: function () { return '<div class="src-win">' + webHTML() + '</div>'; } },
		clip: { label: word("source-clip"), song: ["Scarborough Fair", "Traditional", "Am"], edit: { title: "Scarborough Fair", artist: "Traditional", key: "Am", parts: [[UI.song_editor_section_verse + " 1", ["[Am]Are you going to [G]Scarborough [Am]Fair?", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "Re[Am]member me to [C]one who lives [G]there", "He [Am]once was a [G]true love of [Am]mine"]], [UI.song_editor_section_verse + " 2", ["[Am]Tell him to make me a [G]cambric [Am]shirt", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "With[Am]out no seams nor [C]needle [G]work", "Then [Am]he'll be a [G]true love of [Am]mine"]], [UI.song_editor_section_verse + " 3", ["[Am]Have him wash it in [G]yonder dry [Am]well", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "Where [Am]ne'er a drop of [C]water e'er [G]fell", "And then [Am]he'll be a [G]true love of [Am]mine"]], [UI.song_editor_section_verse + " 4", ["[Am]Tell him to find me an [G]acre of [Am]land", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "Be[Am]tween salt water [C]and the sea [G]strands", "Then [Am]he'll be a [G]true love of [Am]mine"]], [UI.song_editor_section_verse + " 5", ["[Am]Tell him to reap it with a [G]sickle of [Am]leather", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "And [Am]gather it all in a [C]bunch of [G]heather", "Then [Am]he'll be a [G]true love of [Am]mine"]], [UI.song_editor_section_verse + " 6", ["[Am]Are you going to [G]Scarborough [Am]Fair?", "[C]Parsley, [Am]sage, rose[D]mary and [Am]thyme", "Re[Am]member me to [C]one who lives [G]there", "He [Am]once was a [G]true love of [Am]mine"]]] }, html: function () {
			return '<div class="src-win"><div class="src-bar"><i></i><i></i><i></i><span>' + word("notes") + '</span></div><pre class="src-text" id="clip-text">Scarborough Fair\n\nAm             G        Am\nAre you going to Scarborough Fair?\nC        Am   D    Am\nParsley, sage, rosemary and thyme\nAm          C         G\nRemember me to one who lives there\n Am      G        Am\nHe once was a true love of mine</pre></div>'; } },
		doc: { label: word("source-doc"), file: "house-of-the-rising-sun.pdf", song: [risingSun.meta.title, risingSun.meta.artist, risingSun.meta.key], edit: { title: risingSun.meta.title, artist: risingSun.meta.artist, key: risingSun.meta.key, tempo: risingSun.meta.tempo, time: risingSun.meta.time, parts: songParts(risingSun) }, html: function () {
			return '<div class="src-win"><div class="src-bar"><i></i><i></i><i></i><span>house-of-the-rising-sun.pdf</span></div><div class="src-pdf"><h6>' + esc(risingSun.meta.title) + '</h6><small>' + esc(risingSun.meta.artist) + ' · ' + risingSun.meta.time + '</small>' + firstVerse(risingSun).map(function (l) { return "<p>" + overLyrics(esc(l), true) + "</p>"; }).join("") + '</div></div>'; } },
		cho: { label: word("source-cho"), song: [homeOnTheRange.meta.title, homeOnTheRange.meta.artist, homeOnTheRange.meta.key], edit: { title: homeOnTheRange.meta.title, artist: homeOnTheRange.meta.artist, key: homeOnTheRange.meta.key, tempo: homeOnTheRange.meta.tempo, time: homeOnTheRange.meta.time, parts: songParts(homeOnTheRange) }, html: function () {
			var m = homeOnTheRange.meta, head = ["title", "artist", "key", "capo", "time"].map(function (k) { return "{" + k + ": " + m[k] + "}"; }).join("\n");
			var verse = firstVerse(homeOnTheRange).map(function (l) { return esc(l).replace(/\[([^\]]+)\]/g, '[<span class="ch">$1</span>]'); }).join("\n");
			return '<div class="src-win"><div class="src-bar"><i></i><i></i><i></i><span>home-on-the-range.cho</span></div><pre class="src-text"><span class="cp">' + esc(head) + '\n\n{start_of_verse: Verse 1}</span>\n' + verse + '\n<span class="cp">{end_of_verse}</span></pre></div>'; } },
		backup: { label: word("source-backup"), file: "Library.sbpbackup", html: function () {
			return '<div class="src-win"><div class="src-file"><span class="doc"></span><div><b>Library.sbpbackup</b><span>' + word("backup-file", { songs: CAMPFIRE.setlist.songs.length }) + '</span></div></div></div>'; } }
	};
	var cards = {};
	Object.keys(sources).forEach(function (key) {
		var c = d.createElement("div");
		c.className = "src"; c.dataset.src = key; c.setAttribute("aria-hidden", "true");
		c.innerHTML = '<p class="src-label">' + sources[key].label + '</p>' + sources[key].html();
		col.appendChild(c); cards[key] = c;
	});
	// What was copied, said by a toast over the page, the device, and the window alike, as a system says it.
	var toast = d.createElement("div"); toast.className = "toast"; toast.setAttribute("aria-hidden", "true"); col.appendChild(toast);
	function showToast(text) { toast.innerHTML = APP.icon("duplicate") + '<span>' + text + '</span>'; toast.classList.add("on"); }
	var cursor = d.createElement("div"); cursor.className = "cursor"; cursor.setAttribute("aria-hidden", "true"); cursor.innerHTML = cursorIcon; col.appendChild(cursor);

	// ---------- The visual editor (feature-song-editor's Visual pane) ----------
	// A line is its words and its chords, each chord on a character: the app snaps a dragged chord to any letter, not to
	// whole words. The C of the first line starts two letters early, on the "w" of "how", for the visitor to drag onto "sweet".
	function lineModel(src) {
		var text = "", chords = [];
		src.split("[").forEach(function (part, i) {
			var q = i ? part.split("]") : [null, part];
			if (q[0] !== null) chords.push({ at: text.length, name: q[0] });
			text += q[1] || "";
		});
		return { text: text, chords: chords };
	}
	function lineSource(m) {
		var out = "", last = 0;
		m.chords.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (c) { out += m.text.slice(last, c.at) + "[" + c.name + "]"; last = c.at; });
		return out + m.text.slice(last);
	}
	var edLine = lineModel(verses[0][0]);
	var edFix = edLine.chords[2], edHome = edFix.at;
	edFix.at = edHome - 2;
	var edSaved = lineSource(edLine), edStart = edSaved;
	// A line as the Visual pane draws it: plain bold chords over the left edge of their letter.
	function edLineHTML(m) {
		var h = "", last = 0;
		m.chords.slice().sort(function (a, b) { return a.at - b.at; }).forEach(function (c) {
			h += esc(m.text.slice(last, c.at)) + '<span class="ae-at"><b class="c" data-c="' + c.name + '">' + tr(c.name) + '</b></span>';
			last = c.at;
		});
		return h + esc(m.text.slice(last));
	}
	// A part as the Visual pane heads it: its handle, its name in a pill, and its pencil, then what plays it: its play
	// button and its backing style, or, under a verse's head, the chip that gives it a backing.
	function partHead(name, runs, below) {
		return '<div class="ae-head' + (below ? " below" : "") + '">' + APP.icon("drag") + name + APP.icon("edit") + '<span class="ae-runs">' + runs + '</span></div>';
	}
	function partRuns(style) { return '<span class="ae-play">' + APP.icon("play") + '</span><span class="ae-style">' + APP.icon("backing") + style + '</span>'; }
	function partHTML(title, lines, first) {
		var h = '<div class="ae-part">' + partHead('<span class="ae-pill">' + esc(title) + '</span>', '<span class="ae-style">' + APP.icon("add") + UI.backing_add + '</span>', true);
		lines.forEach(function (line, i) { h += '<div class="ae-line"' + (first && !i ? ' id="ed-line1"' : '') + '>' + (first && !i ? "" : edLineHTML(lineModel(line))) + '</div>' + (first && !i ? lineActions() : ""); });
		return h + '<span class="ae-add">' + APP.icon("add") + UI.visual_add_line + '</span></div>';
	}
	// The line typed into has its actions right under it, on one row (TypedLineActions.kt).
	function lineActions() {
		return '<div class="ae-acts"><span class="ae-act">' + APP.icon("chords") + '<span>' + UI.song_editor_insert_chord + '</span></span><span class="ae-act">' + APP.icon("add") + '<span>' + UI.visual_add + '</span></span>' +
			'<span class="ae-act round">' + APP.icon("move_up") + '</span><span class="ae-act round">' + APP.icon("move_down") + '</span><span class="ae-act round">' + APP.icon("more") + '</span></div>';
	}
	// Chord and Add keep their names where the row has room for both, else their icons alone.
	function fitActs() {
		var row = screen.querySelector(".ae-acts");
		row.classList.remove("tight");
		row.classList.toggle("tight", row.scrollWidth > row.clientWidth + 1);
	}
	// Between two parts, a plus on a line adds a section or anything else there (AddBetweenParts.kt).
	function partGap() { return '<div class="ae-gap">' + APP.icon("add") + '</div>'; }
	// The editor's app bar and the rows under it: the key's stepper and the two panes, Visual picked, then the song's own
	// tempo, time signature, and capo.
	function edBar(lead, title, artist, cover) {
		return '<div class="ae-bar"><span class="ap-ib">' + APP.icon(lead) + '</span><span class="ap-cover" style="background-image:url(' + cover + ')"></span>' +
			'<span class="ap-title"><b>' + esc(title) + APP.icon("expand", "chev") + '</b><span>' + esc(artist) + '</span></span>' +
			'<span class="ap-ib off" id="ed-undo" title="' + UI.song_editor_undo + '">' + APP.icon("undo") + '</span><span class="ap-ib off" title="' + UI.song_editor_redo + '">' + APP.icon("redo") + '</span>' +
			'<span class="ap-ib off" id="ed-save" title="' + UI.save + '">' + APP.icon("save") + '</span>' +
			'<span class="ap-ib ae-wide">' + APP.icon("search") + '</span><span class="ap-ib ae-wide">' + APP.icon("find_replace") + '</span><span class="ap-ib">' + APP.icon("more") + '</span></div>';
	}
	function edControls(key, id) {
		return '<div class="ae-ctl"><span class="cs-step ae-step">' + APP.icon("subtract") + '<b' + (id ? ' id="' + id + '"' : '') + '>' + key + '</b>' + APP.icon("add") + '</span>' +
			'<span class="ae-seg"><span class="on">' + UI.backing_view_visual + '</span><span>' + UI.backing_view_text + '</span></span></div>' +
			'<div class="ae-ctl ae-song"><span><bdi>' + tempoHTML(songTempo) + '</bdi></span><span dir="ltr">' + songTime + '</span><span>' + UI.song_editor_insert_capo + '</span></div>';
	}
	// The song's styles as the phone heads the chart with them: the song's own, automatic here, and a + for a new one.
	function edStyleChips(picked) {
		return '<div class="ae-chips"><span class="ae-chip' + (picked ? ' on' : '') + '">' + APP.icon("backing") + UI.backing_songs_style_automatic + '</span>' +
			'<span class="ae-chip on ae-picked" hidden>' + APP.icon("backing") + '<span></span></span>' +
			'<span class="ae-chip ae-new">' + APP.icon("add") + '</span></div>';
	}
	function editorHTML() {
		var intro = UI.song_editor_section_intro;
		var h = '<div class="ed ae">' + edBar("close", meta.title, meta.artist, songCover) +
			'<div class="ae-sync" id="ed-sync"><i></i></div>' + edControls("", "ed-key") +
			'<div class="ae-main"><div class="ae-col"><div class="ae-body">' +
			'<div class="ae-phone"><p class="ae-label">' + UI.backing_styles + '</p>' + edStyleChips(false) + '</div>' +
			'<p class="ae-label">' + UI.backing_chart + '</p>' +
			'<div class="ae-suggest"><span>' + plural("backing_sung_suggestion", verses.length).replace(/%2\$s/, esc(intro)) + '</span><b>' + ui("backing_sung_suggestion_action", esc(intro)) + '</b></div>' + partGap() +
			'<div class="ae-part">' + partHead('<span class="ae-pill ae-intro">' + esc(intro) + '<span id="ed-times"></span></span>', partRuns('<span id="ed-style"></span>')) +
			'<div class="ae-grid">' + gridBars.map(function (beats, i) {
				var last = i === gridBars.length - 1;
				return '<span' + (gridRepeat > 1 && !i ? ' class="rs"' : gridRepeat > 1 && last ? ' class="re"' : '') + '>' + beats.map(function (b) { return b === "." ? '<i>·</i>' : '<b class="c" data-c="' + b + '">' + b + '</b>'; }).join("") + '</span>' + (!last && (i + 1) % gridPerRow === 0 ? '<u></u>' : '');
			}).join("") + APP.icon("add") + '</div></div>';
		// The tune and the picking pattern are drawn as the song shows them.
		sections("abc").forEach(function () { h += partGap() + '<div class="ae-part">' + partHead('<span class="ae-pill">' + UI.song_editor_section_abc + '</span>', partRuns(UI.backing_style_automatic)) + '<div class="staff sv-staff" id="ed-staff" translate="no"></div></div>'; });
		sections("tab").forEach(function (sec) { h += partGap() + '<div class="ae-part">' + partHead('<span class="ae-pill">' + esc(sec.label || UI.song_editor_section_tab) + '</span>', partRuns(UI.backing_style_automatic)) + '<div class="sv-tab" data-tab="' + esc(sec.lines.join("\n")) + '"></div></div>'; });
		verses.forEach(function (v, i) { h += partGap() + partHTML(UI.song_editor_section_verse + " " + (i + 1), v, i === 0); });
		// The one floating play button, at the song column's bottom end; beside it in a wide window, the song's styles.
		h += '</div><span class="cs-play fab ae-fab" style="--s:56">' + APP.icon("play") + '</span></div>' +
			'<aside class="ae-side"><p class="ae-label">' + UI.backing_styles + '</p>' + edStyleChips(true) +
			'<span class="ae-btn">' + APP.icon("play") + UI.style_play + '</span>' +
			'<div id="ed-auto"><p class="ae-text">' + UI.backing_songs_style_automatic_note + '</p><span class="ae-btn tonal">' + APP.icon("backing") + UI.backing_new_style + '</span></div>' +
			'<div class="ae-ctls" id="ed-ctls"><span class="ae-chip">' + UI.backing_chart_replace + '</span><span class="ae-chip" id="ed-swing">' + UI.backing_swing_straight + '</span>' + APP.icon("edit") + APP.icon("save") + APP.icon("delete") + '</div>' +
				'<p class="ae-plays" id="ed-plays"></p><div id="ed-steps"></div></aside></div></div>';
		return h;
	}
	// What the Parts and Styles tabs change: how many times the intro is played, and the style it plays, automatic or
	// one of the built-in styles in the song's time. The song has one to begin with (set where the styles are read), so that
	// the side panel has its tracks to show.
	var edRepeat = gridRepeat, edStyle = 0;
	function edStyles() { return [UI.backing_style_automatic].concat(styles.map(function (st) { return st.name; })); }
	function renderEdParts() {
		$("ed-times").textContent = edRepeat > 1 ? " " + ui("backing_section_passes", edRepeat) : "";
		var name = edStyles()[edStyle], link = '<u>' + esc(UI.song_editor_section_intro) + '</u>';
		$("ed-style").textContent = name;
		// The song's styles add a built-in one picked for the intro, which the side panel then edits in place of the song's.
		d.querySelectorAll(".ae .ae-picked").forEach(function (chip) { chip.hidden = !edStyle; chip.lastChild.textContent = name; });
		d.querySelector(".ae-side .ae-chip").classList.toggle("on", !edStyle);
		$("ed-auto").hidden = !!edStyle;
		// A style picked is edited in the panel as on the Backing screen (SongStylePanel.kt): its tracks' steps, then Add track,
		// the steps per beat, and the pattern's length.
		var own = edStyle ? styleGrid(styles[edStyle - 1]) : null;
		$("ed-ctls").hidden = !own;
		// A style swings where its steps are finer than the beat.
		if (own) $("ed-swing").hidden = own.res === beatsPerBar;
		$("ed-steps").innerHTML = own ? '<div class="gb-grid">' + stepsHTML(own) + '</div><div class="gb-foot"><span class="gb-tonal">' + APP.icon("add") + UI.backing_add_track + '</span><span class="gb-chip">' + stepsName(own) + '</span><span class="gb-chip">' + barsName(own) + '</span></div>' : "";
		$("ed-plays").innerHTML = ui("style_plays_in", link);
	}
	function renderEdLine() {
		$("ed-line1").innerHTML = edLineHTML(edLine);
		$("ed-key").textContent = nameOf(keyIndex());
		$("ed-undo").classList.toggle("off", lineSource(edLine) === edStart);
		// Save is there to press under the Sync tab, whose loupe saves even an unchanged song, so it is never off there.
		$("ed-save").classList.toggle("off", lineSource(edLine) === edSaved && d.querySelector('.chapter[data-key="editor"]').dataset.tab !== "sync");
	}


	// ---------- The toolbox's sheets, as CampfireBottomSheet draws them: 640 dp at most, a close button and a title ----------
	function sheetHead(title, sub, action, ids) {
		return '<div class="cs-head"><span class="ap-ib">' + APP.icon("clear") + '</span><span class="cs-t"><b' + (ids ? ' id="' + ids + '-t"' : '') + '>' + title + '</b>' +
			(sub !== null ? '<span' + (ids ? ' id="' + ids + '-s"' : '') + '>' + sub + '</span>' : '') + '</span>' + (action || "") + '</div>';
	}
	function playButton(size, on) { return '<span class="cs-play" style="--s:' + size + '">' + APP.icon(on ? "stop" : "play") + '</span>'; }
	var tunerStrings = [["E", 2, 82.41], ["A", 2, 110], ["D", 3, 146.83], ["G", 3, 196], ["B", 3, 246.94], ["E", 4, 329.63]];
	function sheetsHTML() {
		var h = '<div class="sheet cs chords">' + sheetHead("", "", playButton(48), "cs-chord") + '<div class="cs-body"><div class="cs-shapes" id="cs-shapes"></div>' +
			'<p class="cs-sec">' + UI.song_details_chord_scales + '</p><div class="cs-chips" id="cs-chips"></div></div></div>';
		h += '<div class="sheet cs scales">' + sheetHead("", "", '<span class="ap-ib">' + APP.icon("scale_degrees") + '</span>', "cs-scale") +
			'<div class="cs-body flush"><div id="fretboard"></div><div class="cs-formula"><span class="sp"></span><span class="f" id="cs-formula"></span>' + playButton(48) + '</div>' +
			'<div id="cs-rel"></div><div id="cs-rows"></div></div></div>';
		h += '<div class="sheet cs metronome">' + sheetHead(UI.song_details_dock_tempo, esc(meta.artist + " - " + meta.title), "") + '<div class="cs-body tempo">' +
			'<span class="cs-step">' + APP.icon("subtract") + '<b id="mt-bpm">' + songTempo + '</b>' + APP.icon("add") + '<i></i>' + APP.icon("tap_tempo") + '</span>' +
			'<div class="cs-beatrow"><span class="mt-beats tp-beats"><i class="acc"></i><i></i><i></i></span><span class="cs-play fab" id="mt-play" style="--s:56">' + APP.icon("play") + '</span></div>' +
			'<p class="cs-note">' + UI.song_details_overrides_none + '</p></div></div>';
		h += '<div class="sheet cs tuner">' + sheetHead(UI.tuner, null, '<span class="cs-seg"><span class="on">' + UI.tuner_strings + '</span><span>' + UI.tuner_mode_chromatic + '</span></span>') +
			'<div class="cs-body tuner"><div class="tn-note" id="tn-note">E<small>2</small></div>' +
			'<div class="tn-meter"><span>' + UI.tuner_flat + '</span>' + meterSVG() + '<span>' + UI.tuner_sharp + '</span></div>' +
			'<p class="tn-read" id="tn-read"></p><p class="tn-freq"><span id="tn-hz"></span><span id="tn-target"></span></p>' +
			'<div class="tn-strings"><b>' + UI.tuner_strings + '</b><span>' + UI.tuner_strings_description + '</span><div class="tn-seg" id="strings">' +
			tunerStrings.map(function (s) { return '<span>' + s[0] + s[1] + '</span>'; }).join("") + '</div></div>' +
			'<div class="tn-ref"><span class="cs-step small">' + APP.icon("subtract") + '<b id="tuner-ref">' + ui("tuner_reference_pitch_value", refHz0) + '</b>' + APP.icon("add") + '</span>' + playButton(48) + '</div></div></div>';
		return h;
	}
	var refHz0 = 440;
	// The meter (TunerMeter.kt): ±50 cents across the width, a tick every 5 cents, the in-tune band ±5 cents, the needle.
	function meterSVG() {
		var W = 480, H = 48, usable = W - 3, x = function (c) { return 1.5 + usable * (c / 50 + 1) / 2; }, h = '<svg class="tn-svg" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="none">';
		h += '<rect class="band" x="' + x(-5) + '" y="' + H * 0.25 + '" width="' + (x(5) - x(-5)) + '" height="' + H * 0.5 + '" rx="4"/>';
		for (var c = -50; c <= 50; c += 5) {
			if (!c) continue;
			var major = c % 10 === 0, len = H * (major ? 0.4 : 0.2);
			h += '<line class="' + (major ? "maj" : "min") + '" x1="' + x(c) + '" x2="' + x(c) + '" y1="' + (H - len) / 2 + '" y2="' + (H + len) / 2 + '"/>';
		}
		h += '<line class="notch" id="tn-notch" x1="' + x(0) + '" x2="' + x(0) + '" y1="' + H * 0.15 + '" y2="' + H * 0.85 + '"/>';
		var u = H * 0.7 / 4;
		h += '<path class="ok" id="tn-ok" d="M' + (x(0) - 1.4 * u) + ' ' + (H / 2 + 0.1 * u) + 'L' + (x(0) - 0.3 * u) + ' ' + (H / 2 + 1.2 * u) + 'L' + (x(0) + 1.6 * u) + ' ' + (H / 2 - 1.2 * u) + '"/>';
		return h + '<line class="needle" id="needle" x1="0" x2="0" y1="' + H * 0.05 + '" y2="' + H * 0.95 + '"/></svg>';
	}
	function meterX(c) { return 1.5 + 477 * (c / 50 + 1) / 2; }

	// ---------- The song view, with its sheets ----------
	// The dock's tempo: its number, and the unit around it, which a phone's smaller tempo chip leaves out.
	function tempoHTML(bpm) {
		var t = ui("song_details_tempo", "{n}").split("{n}");
		return '<small class="u">' + esc(t[0]) + '</small>' + bpm + '<small class="u">' + esc(t[1] || "") + '</small>';
	}
	// The song's step buttons and its pages between them (SongPagerControls.kt): up, a dot a page, and down, at the
	// song's end edge.
	function stepperHTML(n, at) {
		if (n < 2) return "";
		var dots = ""; for (var i = 0; i < n; i++) dots += i === at ? '<i class="on"></i>' : "<i></i>";
		return '<b class="st up' + (at === 0 ? " off" : "") + '">' + APP.icon("back") + '</b><span class="st-dots">' + dots + '</span><b class="st dn' + (at === n - 1 ? " off" : "") + '">' + APP.icon("back") + '</b>';
	}
	// A chord as a chip, as the dock's one row shows the song's chords.
	function chordChip(name) { return '<span class="ap-cchip">' + name + '</span>'; }
	function beatDots() { var h = ""; for (var i = 0; i < beatsPerBar; i++) h += "<i></i>"; return h; }
	// The song details screen, laid out as the app lays it out (feature-song-details, song-view): the app bar, the song in
	// columns, the scales under it, and the dock's side panel (or, on a phone, its rows under the song).
	// A section's head: its name, and on the song page the small button that starts the backing from that section.
	function sectionHead(name, play) {
		return '<span class="ap-pill">' + (name ? '<span>' + esc(name) + '</span>' : '') + APP.icon("expand", "up") + '</span>' +
			(play ? '<span class="sv-secplay' + (play === "first" ? ' sv-gridplay' : '') + '">' + APP.icon("play") + '</span>' : '');
	}
	// A line of chords over lyrics. A bracket starting with * is an annotation, written over the words but no chord; the
	// chords of a song that is only previewed are not the tour's song, so nothing transposes them.
	// A line wraps between its words, as the app's do: the words a chord stands over stay with it, at least as many letters
	// as its name and a space, and the ones after them are free to move to the next row.
	function lyricLine(line, still) {
		var h = '<div class="ap-line">', parts = line.split("[");
		function words(text, name) {
			var all = text.match(/\s*\S+\s*/g) || [text], under = all.shift();
			while (all.length && under.length < name.length + 2) under += all.shift();
			return (esc(under) || "&nbsp;") + '</span></span>' + all.map(function (w) { return '<span class="ap-seg"><span>' + esc(w) + '</span></span>'; }).join("");
		}
		if (parts[0]) h += '<span class="ap-seg"><b></b><span>' + words(parts[0], "");
		parts.slice(1).forEach(function (p) {
			var q = p.split("]"), head = q[0].charAt(0) === "*" ? '<b class="an">' + esc(q[0].slice(1)) + '</b>' : still === true ? '<b>' + esc(q[0]) + '</b>' : '<b class="c" data-c="' + esc(q[0]) + '" data-live="tools">' + esc(q[0]) + '</b>';
			h += '<span class="ap-seg">' + head + '<span>' + words(q[1] || "", q[0]);
		});
		return h + '</div>';
	}
	function songHTML() {
		var h = '<div class="sv ap-song" id="sv"><div class="ap-bar">' +
			'<span class="ap-ib">' + APP.icon("back") + '</span><span class="ap-cover" style="background-image:url(' + songCover + ')"></span>' +
			'<span class="ap-title"><b>' + esc(meta.title) + APP.icon("expand", "chev") + '</b><span>' + esc(meta.artist) + '</span></span>' +
			'<span class="ap-key sv-key">' + keyChip(songKey, "k") + '<small class="kt" dir="ltr"></small></span>' +
			'<span class="ap-ib ap-star">' + APP.icon("setlists_outline") + '</span><span class="ap-ib ap-full">' + APP.icon("fullscreen") + '</span><span class="ap-ib sv-size" id="sv-more">' + APP.icon("more") + '</span>' + menuHTML() + '</div>' + drawBarHTML() +
			'<div class="ap-main"><div class="ap-left"><div class="sv-body"><div class="sv-clip"><div class="sv-cols" id="sv-cols" data-live="read">';
		var counts = {}, seen = {};
		amazing.sections.forEach(function (sec) { counts[sec.kind] = (counts[sec.kind] || 0) + 1; });
		// The song's sections in the file's order. Verses are numbered, as the screenshots' preference has them.
		amazing.sections.forEach(function (sec) {
			seen[sec.kind] = (seen[sec.kind] || 0) + 1;
			var n = counts[sec.kind] > 1 ? " " + seen[sec.kind] : "";
			if (sec.kind === "grid") {
				h += '<div class="sv-sec sv-wordless">' + sectionHead(UI.song_editor_section_intro, "first") + APP.gridHTML(gridBars, gridRepeat, gridPerRow) + '</div>';
			} else if (sec.kind === "abc") {
				h += '<div class="sv-sec sv-wordless">' + sectionHead(UI.song_details_section_abc) + '<div class="staff sv-staff" id="sv-staff" translate="no"></div></div>';
			} else if (sec.kind === "tab") {
				h += '<div class="sv-sec sv-wordless">' + sectionHead(sec.label || UI.song_details_section_tab) + '<div class="sv-tab" data-tab="' + esc(sec.lines.join("\n")) + '"></div></div>';
			} else if (sec.kind === "verse") {
				h += '<div class="sv-sec">' + sectionHead((sec.label || UI.song_editor_section_verse) + n, false);
				sec.lines.filter(function (l) { return l.trim(); }).forEach(function (line) { h += lyricLine(line); });
				h += '</div>';
			}
		});
		h += '</div></div><span class="sv-page" id="sv-page"></span></div><div class="ap-scalebar" id="sv-scales"></div></div>';
		h += '<aside class="ap-panel"><div class="ap-inst"><span><b>' + UI.instrument_guitar + '</b><i></i><b class="s">' + UI.instrument_tuning_standard + '</b></span><span class="ap-round" id="ap-tuner">' + APP.icon("tuner") + '</span></div>' +
			'<div class="ap-diagrams" id="ap-diagrams"></div><div class="ap-chips"><span id="ap-cchips"></span><span id="ap-schips"></span></div>' +
			'<div class="ap-tempo sv-dock"><span class="ap-tl"><b id="dock-bpm">' + tempoHTML(songTempo) + '</b><span class="dots">' + beatDots() + '</span></span><span class="ap-round primary pl">' + APP.icon("metronome_body") + '</span></div></aside></div>';
		h += '<div class="scrim"></div>';
		h += sheetsHTML();
		h += shareHTML();
		return h + '</div>';
	}

	// What the song is drawn with, in the app bar's place while it is drawn on (SongDrawingBar.kt): the tools, the colors,
	// and what a stroke can be taken back with. A narrow bar has the tool and the color in use alone.
	function drawBarHTML() {
		var button = function (ic, cls, tool) { return '<span class="ap-ib' + (cls ? " " + cls : "") + '"' + (tool ? ' data-tool="' + tool + '"' : '') + '>' + APP.icon(ic) + '</span>'; };
		return '<div class="ap-bar dr-bar">' + button("clear", "dr-close") + button("draw", "dr-tool", "pen") + button("highlighter", "dr-tool", "highlighter") + button("eraser", "dr-tool") +
			'<span class="dr-colors">' + ["red", "yellow", "green", "blue"].map(function (c) { return '<span class="ap-ib"><i data-color="' + c + '"></i></span>'; }).join("") + '</span>' +
			button("undo", "dr-undo") + button("redo", "off") + button("delete", "dr-tool dr-all") + button("save", "dr-undo") + '</div>';
	}

	// The song's menu (SongActions.kt, OverflowMenu.kt) and the Share song screen it opens (feature-export): the formats as
	// choice cards with Link chosen, then what the link is, its making, and the code with the link under it.
	function menuHTML() {
		var item = function (ic, label, id) { return '<span class="xm-item"' + (id ? ' id="' + id + '"' : '') + '>' + APP.icon(ic) + label + '</span>'; };
		return '<div class="xm" id="xm">' + item("setlists_outline", UI.songs_choose_setlists, "xm-star") + item("tune", UI.settings) + item("fullscreen", UI.song_details_fullscreen, "xm-full") + item("info", UI.song_details_song_info) + item("edit", UI.songs_edit_song) +
			item("export", UI.share_or_export, "xm-share") + item("delete", UI.songs_delete_song) +
			'<span class="xm-foot">' + UI.song_details_text_size + '<span class="cs-step">' + APP.icon("subtract") + '<b>100%</b>' + APP.icon("add") + '</span></span></div>';
	}
	function shareCard(title, text, on) { return '<div class="xs-card' + (on ? " on" : "") + '"><span><b>' + title + '</b><small>' + text + '</small></span><i>' + (on ? APP.icon("check") : "") + '</i></div>'; }
	function shareBar() {
		return '<div class="ap-bar xs-bar"><span class="ap-ib">' + APP.icon("clear") + '</span>' +
			'<span class="xs-title"><b>' + UI.songs_share_song + '</b><span>' + esc(UI.songs_artist_and_title.replace("%1$s", meta.artist).replace("%2$s", meta.title)) + '</span></span>' +
			'<span class="ap-ib xs-send">' + APP.icon("share") + '</span></div>';
	}
	function shareHTML() {
		var card = shareCard;
		var row = function (ic, label) { return '<div class="xs-row">' + APP.icon(ic) + label + '</div>'; };
		var day = new Date().toLocaleDateString(language, { day: "numeric", month: "long" });
		return '<div class="xs" id="xs" data-state="idle">' + shareBar() +
			'<div class="xs-list" id="xs-list"><p class="xs-sec">' + UI.print_format + '</p><div class="xs-cards">' +
			card(UI.print_format_link, UI.print_format_link_description, true) + card(UI.print_format_chordpro, UI.print_format_chordpro_description) + card(UI.print_format_pdf, UI.print_format_pdf_description) + '</div>' +
			'<p class="xs-msg">' + esc(UI.share_not_shared_song) + '</p>' +
			'<div class="xs-making"><i></i>' + UI.share_creating + '</div>' +
			'<div class="xs-shared"><div class="xs-qr" id="qr-small">' + qrSVG(SHARE_LINK) + '</div><p class="xs-url">' + esc(SHARE_LINK) + '</p><p class="xs-on">' + ui("share_shared_on", day) + '</p>' +
			'<div class="xs-rows">' + row("save", UI.share_save_qr_code) + row("delete", UI.share_stop) + '</div></div></div>' +
			'<span class="xs-fab" id="xs-fab"><span class="mk">' + APP.icon("link") + UI.share_create + '</span><span class="cp">' + APP.icon("duplicate") + UI.share_copy + '</span></span></div>';
	}

	// The same screen with PDF chosen (PdfOptions.kt, PrintPanes.kt, PageButtons.kt), as it opens for a song
	// with every option ticked: the page's and the song sheet's options in their column, and beside them the preview's
	// first page under its page buttons, which is the one picture in it, of the page the app prints (page-export.webp).
	function pdfHTML() {
		var sec = function (label) { return '<p class="xs-sec">' + label + '</p>'; };
		var seg = function (on, off) { return '<div class="xp-seg"><span class="on">' + APP.icon("check") + on + '</span><span>' + off + '</span></div>'; };
		var step = function (label, less, value, more) { return '<div class="xp-row">' + label + '<span class="cs-step">' + APP.icon(less) + '<b>' + value + '</b>' + APP.icon(more) + '</span></div>'; };
		var check = function (label) { return '<div class="xp-check"><i>' + APP.icon("check") + '</i>' + label + '</div>'; };
		return '<div class="xs xp">' + shareBar() + '<div class="xp-body"><div class="xp-opts">' + sec(UI.print_format) + '<div class="xs-cards">' +
			shareCard(UI.print_format_link, UI.print_format_link_description) + shareCard(UI.print_format_chordpro, UI.print_format_chordpro_description) + shareCard(UI.print_format_pdf, UI.print_format_pdf_description, true) + '</div>' +
			sec(UI.print_section_page) + seg(UI.print_a4, UI.print_letter) + seg(UI.print_portrait, UI.print_landscape) +
			step(UI.song_details_text_size, "text_decrease", ui("print_font_size", 12), "text_increase") + step(UI.print_margins, "subtract", ui("print_margin", 15), "add") + check(UI.print_page_numbers) +
			sec(UI.print_section_player) + '<p class="xs-msg xp-msg">' + UI.print_section_player_description + '</p>' +
			'<div class="xp-row">' + UI.settings_instrument + '<span class="gb-chip xp-inst">' + UI.instrument_guitar + '<i></i>' + UI.instrument_tuning_standard + '</span></div>' +
			'<div class="xp-row">' + UI.settings_notation + '<span class="gb-chip">' + UI.settings_notation_standard + '</span></div>' +
			sec(UI.print_song_sheet) + step(UI.print_columns, "subtract", 2, "add") + [UI.print_title, UI.print_metadata, UI.print_key, UI.print_tempo].map(check).join("") + '</div>' +
			'<div class="xp-view"><span class="xp-pages">' + APP.icon("previous", "off") + '<b>' + UI.print_page.replace("%1$d", 1).replace("%2$d", 2) + '</b>' + APP.icon("next") + '</span>' +
			'<span class="xp-page">' + $("tour-export").innerHTML + '</span></div></div>' +
			'<span class="xs-fab"><span>' + APP.icon("save") + UI.save + '</span></span></div>';
	}

	// The Setlists screen with one setlist's songs (SetlistList.kt, SetlistSummary.kt, SetlistSongRow.kt), as the store
	// screenshot of it: the set's name pinned in the bar, when it is and how long it runs, its note, and its songs in order,
	// a column of them under a navigation bar on a phone, a grid of them beside the rail on a wider screen. A row's menu
	// is the one the app gives a song in a setlist (SetlistEntryActions.kt), opened and used to move a song by a place.
	var setlist = CAMPFIRE.setlist;
	function setlistHTML() {
		var secs = 0, open = false;
		setlist.songs.forEach(function (r) { var m = /^(\d+):(\d\d)$/.exec(r[6] || ""); if (m) secs += +m[1] * 60 + +m[2]; else open = true; });
		var time = Math.floor(secs / 60) + ":" + ("0" + secs % 60).slice(-2);
		var item = function (ic, label, id) { return '<span class="xm-item"' + (id ? ' id="' + id + '"' : '') + '>' + APP.icon(ic) + label + '</span>'; };
		var h = '<div class="sl ls" id="sl">' + railHTML("setlists") +
			'<div class="xm sl-menu" id="sl-menu">' + item("move_up", UI.setlists_move_up, "sl-up") + item("move_down", UI.setlists_move_down, "sl-down") + item("setlists_remove", UI.setlists_remove_song) +
			item("setlists", UI.songs_choose_setlists) + item("edit", UI.songs_edit_song) + item("export", UI.share_or_export) + '</div>' +
			'<div class="sl-main"><div class="sl-bar"><b>' + esc(setlist.title) + '</b>' + APP.icon("songs") + APP.icon("more") +
			'<span class="ls-tools">' + APP.icon("search") + APP.icon("sort") + '</span><span class="ls-fab">' + APP.icon("add") + '</span></div>' +
			'<div class="sl-sum"><span>' + APP.icon("calendar") + UI.setlists_countdown_tomorrow + '</span><span>' + APP.icon("clock") + ui("setlists_total_duration", open ? ui("setlists_total_duration_minimum", time) : time) + '</span></div>' +
			'<p class="sl-desc">' + esc(setlist.description) + '</p><div class="sl-cards" id="sl-cards">';
		setlist.songs.forEach(function (r, i) {
			h += '<div class="sl-card" data-i="' + i + '"><span class="sl-no">' + (i + 1) + '</span><span class="ls-cover">' + (r[5] ? '<img src="' + ASSETS + 'covers/' + r[5] + '" alt="" loading="lazy">' : APP.icon("album")) + '</span>' +
				'<span class="ls-text"><b>' + esc(r[0]) + '</b><span class="a">' + esc(r[1]) + '</span><span class="ls-det">' + (r[2] ? '<em>' + keyName(r[2]) + '</em>' : '') +
				(r[3] ? '<span>' + APP.icon("metronome_body", "mt") + ui("song_details_tempo", r[3]) + (r[4] && r[4] !== "4/4" ? " " + r[4] : "") + '</span>' : '') +
				(r[6] ? '<span>' + APP.icon("clock", "mt") + r[6] + '</span>' : '') + '</span></span>' + APP.icon("more") + '</div>';
		});
		return h + '</div><div class="sl-choose">' + APP.icon("add") + UI.setlists_choose_songs + '</div></div><nav class="ls-bottom">' + bottomItems.map(function (n) { return '<span' + (n[0] === "setlists" ? ' class="on"' : '') + '><i>' + APP.icon(n[0]) + '</i>' + n[1] + '</span>'; }).join("") + '</nav></div>';
	}
	// ---------- The Backing screen (BackingWorkbench.kt): the pinned row, then Backing style, Tempo, and Chart in one page ----------
	// The app's built-in styles written in the song's meter, Waltz first as the app offers them.
	var styles = CAMPFIRE.styles.filter(function (s) { return s.time === songTime; }), styleNo = 0;
	var instrumentNames = { kick: UI.backing_kick, snare: UI.backing_snare, hat: UI.metronome_sound_hi_hat, bass: UI.instrument_bass, guitar: UI.instrument_guitar, ukulele: UI.instrument_ukulele, pad: UI.backing_pad, keys: UI.backing_keys, organ: UI.backing_organ };
	var strummed = ["guitar", "ukulele", "mandolin", "banjo"], melodic = ["bass", "keys", "pad", "organ"];
	// A style as one grid: as many bars as its longest track, each as many steps as its finest bar. A track's bar of fewer
	// steps puts each on the column it starts at, a held chord holding on; a shorter track repeats, as the app loops it.
	function styleGrid(style) {
		var parsed = style.tracks.map(function (tr) { return { name: tr[0], bars: tr[1].split("|").map(function (b) { return b.trim().split(/\s+/); }) }; });
		var bars = Math.max.apply(null, parsed.map(function (p) { return p.bars.length; }));
		var res = Math.max.apply(null, parsed.map(function (p) { return Math.max.apply(null, p.bars.map(function (b) { return b.length; })); }));
		parsed.forEach(function (p) {
			p.steps = [];
			for (var bar = 0; bar < bars; bar++) {
				var b = p.bars[bar % p.bars.length], cols = [];
				for (var s = 0; s < res; s++) cols.push(b.length === 1 && b[0] === "~" ? "-" : ".");
				b.forEach(function (tok, i) { cols[Math.round(i * res / b.length)] = tok; });
				p.steps = p.steps.concat(cols);
			}
		});
		return { tracks: parsed, bars: bars, res: res, steps: bars * res };
	}
	var pattern = styleGrid(styles[0]);
	// A step as StepCell draws it: the file's own mark, a sounding step in the primary container, a rest or a hold in a
	// surface a tone lighter where a beat starts.
	function cellOf(tok, s, row, pattern) {
		var rest = tok === "." || tok === "-";
		var cls = "gb-cell" + (s % (pattern.res / beatsPerBar) === 0 ? " beat" : "") + (rest ? "" : " on") + (tok === "X" ? " acc" : "");
		return '<span class="' + cls + '" data-step="' + s + '" data-row="' + row + '" data-live="backing"><b>' + (tok === "." ? "·" : tok) + '</b></span>';
	}
	function stepsHTML(pattern) {
		var h = "";
		pattern.tracks.forEach(function (tr, row) {
			h += '<div class="gb-row"><span class="gb-head">' + esc(instrumentNames[tr.name.split(/\s+/).pop()] || tr.name) + '</span>';
			tr.steps.forEach(function (tok, s) { h += (s && s % pattern.res === 0 ? '<i class="gb-barline"></i>' : "") + cellOf(tok, s, row, pattern); });
			h += '</div>';
		});
		return h;
	}
	function stepsName(pattern) { var per = pattern.res / beatsPerBar; return per === 1 ? UI.backing_steps_quarters : per === 2 ? UI.backing_steps_eighths : per === 3 ? UI.backing_steps_triplets : UI.backing_steps_sixteenths; }
	function barsName(pattern) { return plural("backing_pattern_bars", pattern.bars); }
	function stepper(value, tap) { return '<span class="cs-step">' + APP.icon("subtract") + '<b>' + value + '</b>' + APP.icon("add") + (tap ? '<i></i>' + APP.icon("tap_tempo") : "") + '</span>'; }
	function styleHTML() {
		var nav = function (cls, items, on) { return '<nav class="' + cls + '">' + items.map(function (n) { return '<span' + (n[0] === on ? ' class="on"' : '') + '><i>' + APP.icon(n[0]) + '</i>' + n[1] + '</span>'; }).join("") + '</nav>'; };
		var sign = '<rect x="1.75" y="14.4" width="2.5" height="19.2" rx="1.25"/><circle cx="7.5" cy="20.2" r="1.5"/><circle cx="7.5" cy="27.8" r="1.5"/>';
		var h = '<div class="gb ls" id="gb">' + railHTML("backing") + nav("ls-bottom", bottomItems, "tools") +
			// Above the bar, the tools behind its Tools item, Backing chosen and named (ToolsButtonGroup.kt).
			'<div class="gb-tools">' + ["metronome_body", "tuner", "backing", "chords", "scales"].map(function (t) { return '<span' + (t === "backing" ? ' class="on"' : '') + '>' + APP.icon(t) + (t === "backing" ? UI.backing : '') + '</span>'; }).join("") + '</div>' +
			'<div class="gb-main">' +
			'<div class="gb-top"><span class="gb-seg"><span class="on">' + UI.backing_view_visual + '</span><span>' + UI.backing_view_text + '</span></span>' +
			'<span class="gb-pill">' + APP.icon("undo", "off") + APP.icon("redo", "off") + '<span class="click">' + APP.icon("metronome_body") + APP.icon("metronome_pendulum") + '</span>' + APP.icon("more") + '</span>' +
			'<span class="gb-play">' + APP.icon("play") + '</span></div><div class="gb-page">' +
			'<p class="gb-title" id="gb-title"></p><div class="gb-set"><span class="gb-chip" id="gb-style" data-live="backing"></span><span class="gb-chip">' + songTime + '</span></div>' +
			'<div class="gb-grid" id="gb-steps-wrap"></div>' +
			'<div class="gb-foot"><span class="gb-tonal">' + APP.icon("add") + UI.backing_add_track + '</span><span class="gb-chip" id="gb-res"></span><span class="gb-chip" id="gb-bars"></span></div>' +
			'<p class="gb-title">' + UI.song_editor_insert_tempo + '</p><div class="gb-tempo">Andante' + stepper(songTempo, true) + '</div>' +
			'<div class="gb-slider"><i style="width:' + ((songTempo - 30) / 270 * 100).toFixed(1) + '%"></i><b></b><i></i></div>' +
			'<p class="gb-title">' + UI.backing_chart + '</p><div class="gb-key">' + stepper('<span class="k">' + songKey + '</span>') + '</div>' +
			'<div class="gb-sec"><span id="gb-sec"><b>' + UI.song_editor_section_intro + '</b><i id="gb-pass"></i></span><em>' + APP.icon("edit") + '</em></div><div class="gb-lane">';
		gridBars.forEach(function (beats, i) {
			h += '<div class="gb-bar" data-bar="' + i + '">' + (i === 0 && gridRepeat > 1 ? '<svg class="s" viewBox="0 0 10 48">' + sign + '</svg>' : "") +
				beats.map(function (b) { return b === "." ? '<span>·</span>' : '<span class="c" data-c="' + b + '">' + b + '</span>'; }).join("") +
				(i === gridBars.length - 1 && gridRepeat > 1 ? '<svg class="e" viewBox="0 0 10 48">' + sign + '</svg>' : "") + '</div>' +
				(i < gridBars.length - 1 && (i + 1) % gridPerRow === 0 ? '<u></u>' : '');
		});
		return h + APP.icon("add") + '</div><span class="gb-tonal gb-add">' + APP.icon("add") + UI.backing_add_section + '</span></div></div></div>';
	}
	function renderStyle() {
		$("gb-steps-wrap").innerHTML = stepsHTML(pattern);
		$("gb-title").textContent = UI.backing_style + " · " + styles[styleNo].name; $("gb-style").textContent = styles[styleNo].name;
		$("gb-res").textContent = stepsName(pattern); $("gb-bars").textContent = barsName(pattern);
		stepCells = screen.querySelectorAll("#gb .gb-cell");
	}
	// The app opens a list of what a step can be; here a tap goes through that list: a strummed or struck step through a
	// rest, a hit, and an accent, a note through the chord's root, third, fifth, and octave.
	function cycleStep(cell) {
		var tr = pattern.tracks[+cell.dataset.row], s = +cell.dataset.step, tok = tr.steps[s];
		var list = melodic.indexOf(tr.name.split(/\s+/).pop()) !== -1 ? [".", "R", "3", "5", "8"] : [".", "x", "X"];
		var next = list[(list.indexOf(tok) + 1) % list.length];
		tr.steps[s] = next;
		cell.outerHTML = cellOf(next, s, +cell.dataset.row);
		stepCells = screen.querySelectorAll("#gb .gb-cell");
	}
	function setStyle(n) {
		styleNo = (n + styles.length) % styles.length; pattern = styleGrid(styles[styleNo]);
		renderStyle();
		if (playing) { setPlaying(false); setPlaying(true); }
		refreshLoupe(true);
	}

	var layers = { lib: libHTML(), editor: editorHTML(), song: songHTML(), setlist: setlistHTML(), pdf: pdfHTML(), style: styleHTML() };
	Object.keys(layers).forEach(function (key) {
		var el = d.createElement("div");
		el.className = "layer"; el.dataset.screen = key; el.innerHTML = layers[key];
		screen.insertBefore(el, chip);
	});
	edStyle = styles.map(function (st) { return st.id; }).indexOf("waltz-ballad") + 1;
	renderEdParts();
	var heroShot = d.createElement("div");
	heroShot.className = "layer hero-shot";
	// The hero's own screenshot, by the addresses the page names it with, so that it is downloaded once and is the
	// one of the page's language.
	var heroPicture = heroFrame.querySelector("picture").cloneNode(true);
	heroPicture.removeAttribute("class"); heroPicture.querySelector("img").alt = "";
	heroShot.appendChild(heroPicture);
	screen.insertBefore(heroShot, chip);
	var sv = $("sv"), lib = $("lib"), cols = $("sv-cols"), srcWeb = $("src-web");
	libReset(); renderEdLine();
	var stepCells = []; renderStyle();
	$("gb-pass").textContent = gridRepeat > 1 ? UI.backing_section_passes.replace("%1$d", gridRepeat) : "";

	// ---------- Transposition, scales, and everything that follows the key ----------
	var selectedChord = songChords[0], scaleKind = 0, bpm = songTempo, refHz = 440;
	// The scales the app suggests for Amazing Grace, as its current render shows them: the home scale, its pentatonic and
	// hexatonic, then "Over G7" the Mixolydian. The third item names the chord the last one is for.
	var scaleById = {}; CAMPFIRE.scales.forEach(function (s) { scaleById[s.id] = s; });
	function scaleName(id) { return CAMPFIRE.scaleNames[id] || id; }
	var suggested = [["major", 0], ["major_pentatonic", 0], ["major_hexatonic", 0], ["mixolydian", 0, "G7"]];
	function scaleDefs() {
		var root = keyIndex();
		return suggested.map(function (x) { var s = scaleById[x[0]]; return { id: s.id, name: nameOf(root + x[1]) + " " + scaleName(s.id), root: (root + x[1]) % 12, steps: s.semitones, degrees: s.degrees, aliases: s.aliases }; });
	}
	// The dock's diagrams: the song's chords at this transposition, each its first shape in the app's guitar table.
	function renderPanel() {
		$("ap-diagrams").innerHTML = songChords.map(function (c) {
			var m = /^([A-G])(.*)$/.exec(c), pc = (idx[m[1]] + offset + 24) % 12;
			var all = shapesOf(pc, m[2]);
			return '<span class="ap-dcell"><b class="c" data-c="' + c + '">' + tr(c) + '</b>' + APP.diagramSVG(all[picked[pc + m[2]] || 0] || all[0], pc) + '</span>';
		}).join("");
		$("ap-cchips").innerHTML = songChords.map(function (c) { return chordChip(tr(c)); }).join("");
	}
	// Chord tones and names: the qualities the song and a seven-note scale need, as the app's table names them.
	var qualities = { "": [0, 4, 7], m: [0, 3, 7], "7": [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], dim: [0, 3, 6], m7b5: [0, 3, 6, 10] };
	function shapesOf(pc, q) { return CAMPFIRE.guitarAll[ascii[pc] + q] || CAMPFIRE.guitarAll[asciiSharp[pc] + q] || CAMPFIRE.guitarAll[asciiFlat[pc] + q] || []; }
	function qName(q) { return q.replace("b5", "♭5"); }
	// The shape picked for each chord, by its note and quality, which the dock then draws, as the app keeps it.
	var selectedShape = 0, picked = {};
	// The chord sheet (ChordShapeSheet.kt): every shape in the app's table, the one the song draws selected, then the
	// scales that hold the chord. For a major chord the first four are in the order the app's B major sheet shows.
	function renderShapes() {
		renderPanel();
		var m = /^([A-G])(.*)$/.exec(selectedChord), pc = (idx[m[1]] + offset + 24) % 12, q = m[2], tones = qualities[q] || qualities[""];
		selectedShape = picked[pc + q] || 0;
		$("cs-chord-t").textContent = ui("song_details_chord_shape_choose", tr(selectedChord));
		$("cs-chord-s").textContent = tones.map(function (i) { return nameOf(pc + i); }).join(" ");
		$("cs-shapes").innerHTML = shapesOf(pc, q).map(function (sh, i) { return '<span class="cs-shape' + (i === selectedShape ? " on" : "") + '" data-i="' + i + '">' + APP.chordSVG(sh, pc, 112, 140, true) + '</span>'; }).join("");
		var first = q === "" ? ["major", "major_pentatonic", "mixolydian", "major_blues"] : [];
		var fits = CAMPFIRE.scales.filter(function (s) { return tones.every(function (i) { return s.semitones.indexOf(i) !== -1; }); }).map(function (s) { return s.id; });
		var order = first.filter(function (id) { return fits.indexOf(id) !== -1; }).concat(fits.filter(function (id) { return first.indexOf(id) === -1; }));
		$("cs-chips").innerHTML = order.map(function (id) { return '<span>' + nameOf(pc) + " " + scaleName(id) + '</span>'; }).join("");
	}
	// The scale sheet (ScaleSheet.kt): the neck with every note of the scale to the 12th fret, labelled with degrees, the
	// formula, how it relates to others, and the chords on each step for a seven-note scale.
	var modes = { dorian: [2, 2], phrygian: [3, 4], lydian: [4, 5], mixolydian: [5, 7], natural_minor: [6, 9], locrian: [7, 11] };
	function renderScale() {
		var defs = scaleDefs(), sc = defs[scaleKind], notes = sc.steps.map(function (s) { return nameOf(sc.root + s); });
		$("sv-scales").innerHTML = $("ap-schips").innerHTML = defs.map(function (x, i) { return (suggested[i][2] ? '<em>' + esc(ui("song_details_scales_over", tr(suggested[i][2]))) + '</em>' : '') + '<span' + (i === scaleKind ? ' class="on"' : '') + '>' + x.name + '</span>'; }).join("");
		$("cs-scale-t").textContent = sc.name;
		$("cs-scale-s").textContent = notes.join(" ");
		var deg = sc.degrees.map(function (g) { return g.replace("b", "♭").replace("#", "♯"); });
		var gaps = sc.steps.map(function (s, i) { var n = (i + 1 < sc.steps.length ? sc.steps[i + 1] : 12) - s; return n === 1 ? "H" : n === 2 ? "W" : n === 3 ? "W+H" : n + ""; });
		$("cs-formula").innerHTML = '<b>' + deg.join("  ") + '</b><small>' + gaps.join(" ") + '</small>';
		var rel = [];
		if (modes[sc.id]) rel.push(ui("scales_mode_of", modes[sc.id][0]).replace("%2$s", nameOf(sc.root - modes[sc.id][1]) + " " + scaleName("major")));
		if (sc.id === "major") rel.push(ui("scales_relative_minor", nameOf(sc.root + 9) + " " + scaleName("natural_minor")));
		if (sc.aliases.length) rel.push(ui("scales_also_called", sc.aliases.join(", ")));
		$("cs-rel").innerHTML = rel.map(function (r) { return '<p class="cs-rel">' + esc(r) + '</p>'; }).join("");
		var rows = "";
		if (sc.steps.length === 7) {
			var tri = [], sev = [];
			sc.steps.forEach(function (st, i) {
				var third = (sc.steps[(i + 2) % 7] - st + 12) % 12, fifth = (sc.steps[(i + 4) % 7] - st + 12) % 12, sixth = (sc.steps[(i + 6) % 7] - st + 12) % 12, pc = (sc.root + st) % 12;
				var t3 = third === 4 && fifth === 7 ? "" : third === 3 && fifth === 7 ? "m" : third === 3 && fifth === 6 ? "dim" : null;
				var t7 = third === 4 && fifth === 7 && sixth === 11 ? "maj7" : third === 4 && fifth === 7 && sixth === 10 ? "7" : third === 3 && fifth === 7 && sixth === 10 ? "m7" : third === 3 && fifth === 6 && sixth === 10 ? "m7b5" : null;
				if (t3 !== null) tri.push([pc, t3]);
				if (t7 !== null) sev.push([pc, t7]);
			});
			var cell = function (c) { return '<span class="cs-cell"><b>' + nameOf(c[0]) + qName(c[1]) + '</b>' + APP.chordSVG(shapesOf(c[0], c[1])[0], c[0], 64, 80, false) + '</span>'; };
			rows = '<p class="cs-sec">' + UI.scales_chords + '</p><div class="cs-row">' + tri.map(cell).join("") + '</div>' +
				'<p class="cs-sec">' + UI.scales_sevenths + '</p><div class="cs-row">' + sev.map(cell).join("") + '</div>';
		}
		$("cs-rows").innerHTML = rows;
		$("fretboard").innerHTML = fretboardSVG(sc, deg);
	}
	// The neck (ScaleDiagram.kt, drawFretboard): 12 frets, the highest string on top, an open-note column left of the nut.
	function fretboardSVG(sc, deg) {
		var W = 608, strings = [4, 9, 2, 7, 11, 4], H = 16 + 22 * 6, fg = W / (12 + 0.62), nut = 0.62 * fg, band = nut, rg = (H - band) / 6;
		var thin = Math.max(1, Math.min(rg, fg) * 0.06), r = Math.min(fg * 0.42, rg * 0.46), fx = function (f) { return nut + f * fg; };
		var h = '<svg class="fretboard" viewBox="0 0 ' + W + ' ' + H + '" style="width:100%">', y0 = rg / 2, y5 = 5.5 * rg;
		[3, 5, 7, 9].forEach(function (f) { h += '<circle class="inlay" cx="' + (fx(f) - fg / 2) + '" cy="' + (H - band) / 2 + '" r="' + r * 0.3 + '"/>'; });
		[0.25, 0.75].forEach(function (k) { h += '<circle class="inlay" cx="' + (fx(12) - fg / 2) + '" cy="' + (H - band) * k + '" r="' + r * 0.3 + '"/>'; });
		for (var f = 0; f <= 12; f++) h += '<line class="fl" x1="' + fx(f) + '" x2="' + fx(f) + '" y1="' + y0 + '" y2="' + y5 + '" stroke-width="' + (f ? thin : thin * 3) + '"/>';
		for (var s = 0; s < 6; s++) h += '<line class="fl" x1="' + nut + '" x2="' + fx(12) + '" y1="' + (s + 0.5) * rg + '" y2="' + (s + 0.5) * rg + '" stroke-width="' + thin * (1 + s / 5 * 0.8) + '"/>';
		for (s = 0; s < 6; s++) for (f = 0; f <= 12; f++) {
			var dg = sc.steps.indexOf(((strings[5 - s] + f) % 12 - sc.root + 12) % 12);
			if (dg === -1) continue;
			var cx = f ? fx(f) - fg / 2 : nut / 2, cy = (s + 0.5) * rg, root = dg === 0, size = Math.min(r * 1.05, 1.8 * r / (deg[dg].length * 0.62));
			h += f ? '<circle class="nd' + (root ? " root" : "") + '" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>' : '<circle class="nr' + (root ? " root" : "") + '" cx="' + cx + '" cy="' + cy + '" r="' + (r - thin / 2) + '" stroke-width="' + thin * 1.5 + '"/>';
			h += '<text class="nl' + (f ? "" : " at-nut") + (root ? " root" : "") + '" x="' + cx + '" y="' + cy + '" font-size="' + size + '">' + deg[dg] + '</text>';
		}
		[3, 5, 7, 9, 12].forEach(function (f) { h += '<text class="fno" x="' + (fx(f) - fg / 2) + '" y="' + (H - band / 2) + '" font-size="' + fg * 0.44 + '">' + f + '</text>'; });
		return h + '</svg>';
	}
	// The staves abc2svg engraved at this transposition, their chord symbols named as the lyrics' are; the tab's frets
	// moved on the neck, an octave up where one would fall below the nut, its tuning left alone.
	var staffChords = null, textSizes = [1, 1.25, 1.6, 2], sizeIndex = 0;
	// The widths of column the staves are engraved for (tour-engrave.js), and the one the song's is drawn from.
	var staffWidths = [460, 560, 368, 288, 230], staffWidth = 460;
	// The engraving nearest to a column's width, in units of the text size. It fills the column (tour.css).
	function staffFor(units) {
		return staffWidths.reduce(function (best, w) { return Math.abs(Math.log(w / units)) < Math.abs(Math.log(best / units)) ? w : best; });
	}
	function drawStaff(staff, width) {
		if (!staff || typeof CAMPFIRE_STAVES === "undefined") return;
		// Each symbol is named as the lyrics' chords are, from the one it is drawn for as written, which is in the same
		// place in the untransposed staves (NotationChordNames.kt).
		if (!staffChords) { var tmp = d.createElement("div"); tmp.innerHTML = CAMPFIRE_STAVES[0]; staffChords = [].map.call(tmp.querySelectorAll(".gch"), function (g) { return g.textContent.trim(); }); }
		staff.innerHTML = CAMPFIRE_STAVES[width === staffWidths[0] ? offset : offset + "@" + width];
		staff.querySelectorAll(".gch").forEach(function (g, i) { var c = staffChords[i]; g.textContent = c && /^[A-G][#b]?/.test(c) ? tr(c) : g.textContent.replace(/#/g, "♯").replace(/([A-G])b/g, "$1♭"); });
	}
	function renderNotation() {
		drawStaff($("sv-staff"), staffWidth); drawStaff($("ed-staff"), staffWidths[0]);
		// The tab engraved as the app engraves it, its frets moved on the neck (an octave up where one would fall below the
		// nut), its tuning left alone, and its chords named as the song's are.
		screen.querySelectorAll(".sv-tab").forEach(function (box) {
			var lines = box.dataset.tab.split("\n"), low = 0;
			lines.forEach(function (l) { if (/^[a-zA-Z]?\|/.test(l)) l.replace(/\d+/g, function (n) { low = Math.min(low, +n + offset); }); });
			var shift = offset + (low < 0 ? 12 : 0);
			// Systems of whole bars: each paragraph of the tab (its chord line and six strings) engraved on its own.
			var systems = [], cur = [];
			lines.forEach(function (l) { if (!l.trim()) { if (cur.length) systems.push(cur); cur = []; } else cur.push(/^[a-zA-Z]?\|/.test(l) ? l.replace(/\d+/g, function (n) { var v = String(+n + shift); return v; }) : l); });
			if (cur.length) systems.push(cur);
			box.innerHTML = systems.map(function (sys) { return APP.tabSVG(sys, tr); }).join("");
			box.querySelectorAll(".tch").forEach(function (c) { c.classList.add("c"); });
		});
	}
	function retranspose() {
		renderNotation();
		screen.querySelectorAll(".c").forEach(function (c) { c.textContent = tr(c.dataset.c); });
		screen.querySelectorAll(".k").forEach(function (k) { k.textContent = nameOf(keyIndex()); });
		// The song's chip names the semitones it is moved by after its key, as the app's does (KeyChip.kt).
		screen.querySelectorAll(".kt").forEach(function (k) { k.textContent = offset ? "(" + (offset > 0 ? "+" : "") + offset + ")" : ""; });
		renderShapes(); renderScale(); renderEdLine();
	}
	function setBpm(v) {
		bpm = clamp(v, 40, 220);
		$("dock-bpm").innerHTML = tempoHTML(bpm); $("mt-bpm").textContent = bpm; $("mt-bpm").classList.toggle("changed", bpm !== songTempo);
		var bar = (3 * 60 / bpm) + "s";
		sv.style.setProperty("--bar", bar); col.style.setProperty("--bar", bar);
		if (metroOn) setMetro(true);
	}
	retranspose();

	// ---------- Sheets over the song ----------
	var sheet = null, tunerTimer = null;
	function setSheet(name) {
		if (sheet === name) return;
		sheet = name;
		if (name) sv.dataset.sheet = name; else delete sv.dataset.sheet;
		if (name !== "metronome" && metroOn) setMetro(false);
		sv.classList.toggle("ticking", (name === "metronome" && metroOn) || playing);
		if (name === "tuner") startTuner(); else stopTuner();
	}
	// The tuner hearing each string in turn, as a player tunes: flat, closer, in tune, the string checked off.
	function startTuner() {
		stopTuner();
		var spans = d.querySelectorAll("#strings span"), needle = $("needle"), str = 0, k = 0, path = [-34, -21, -12, -7, -3, 0, 0, 0];
		function step() {
			if (str >= 6) { str = 0; k = 0; }
			spans.forEach(function (s, i) { s.classList.toggle("ok", i < str || (i === str && path[k] === 0)); s.classList.toggle("cur", i === str); });
			var c = path[k], s = tunerStrings[str], target = s[2] * refHz / 440, inTune = c === 0;
			$("tn-note").innerHTML = s[0] + "<small>" + s[1] + "</small>";
			$("tn-note").classList.toggle("in", inTune);
			sv.querySelector(".sheet.tuner").classList.toggle("in", inTune);
			needle.setAttribute("x1", meterX(c)); needle.setAttribute("x2", meterX(c));
			$("tn-read").textContent = inTune ? UI.tuner_in_tune : "\u200e" + (c > 0 ? "+" : "−") + plural("tuner_cents", Math.abs(c));
			$("tn-hz").textContent = ui("tuner_frequency", (target * Math.pow(2, c / 1200)).toFixed(1));
			$("tn-target").textContent = ui("tuner_target_frequency", target.toFixed(1));
			if (++k >= path.length) { k = 0; str++; }
		}
		step();
		if (!reduced.matches) tunerTimer = setInterval(step, 320);
	}
	function stopTuner() { clearInterval(tunerTimer); tunerTimer = null; }

	// ---------- Drawing on the song ----------
	// The first line sung is there to draw on in the loupe, larger, and the same strokes are on it in the device. As in the
	// app (ui/drawing), a stroke belongs to the words: one on a single word keeps its shape and hangs from the letter in its
	// middle, any other runs from letter to letter, stretched and cut with the words as they wrap. A stroke's points are in
	// ems from the middle of the letters' height, those of one that runs along the words counted in letters across.
	var drawnText = lineModel(verses[0][0]).text, tool = "pen", strokes = [circled("grace"), highlighted("sweet the sound")];
	function circled(name) {
		var at = drawnText.indexOf(name), points = [], reach = name.length * 0.3 + 0.1;
		for (var a = -2.3; a < 4.5; a += 0.25) points.push([Math.cos(a) * reach * (1 + 0.02 * a), Math.sin(a) * (0.7 + 0.03 * a) - 0.02 * a]);
		return { tool: "pen", at: at + name.length / 2, points: points };
	}
	function highlighted(name) {
		var at = drawnText.indexOf(name), points = [];
		for (var i = 0; i <= name.length; i++) points.push([at + i, 0.05 * Math.sin(i / 3)]);
		return { tool: "highlighter", points: points };
	}
	// Where each letter of a line stands in it, in its own pixels, however the device is scaled: its rows are found by it.
	function lettersOf(line, words) {
		var box = line.getBoundingClientRect(), k = box.width / line.offsetWidth || 1, range = d.createRange(), all = [];
		words.forEach(function (el) {
			var node = el.firstChild;
			for (var i = 0; node && i < node.length; i++) {
				range.setStart(node, i); range.setEnd(node, i + 1);
				var r = range.getClientRects()[0], last = all[all.length - 1];
				// A space at the end of a row takes no room.
				all.push(r ? { left: (r.left - box.left) / k, right: (r.right - box.left) / k, middle: ((r.top + r.bottom) / 2 - box.top) / k } : { left: last ? last.right : 0, right: last ? last.right : 0, middle: last ? last.middle : 0 });
			}
		});
		return { all: all, em: words.length ? parseFloat(getComputedStyle(words[0]).fontSize) : 0 };
	}
	function curve(points) {
		var path = "M" + points[0].map(px);
		for (var i = 1; i < points.length - 1; i++) path += "Q" + points[i].map(px) + " " + px((points[i][0] + points[i + 1][0]) / 2) + "," + px((points[i][1] + points[i + 1][1]) / 2);
		return path + "L" + points[points.length - 1].map(px);
	}
	function px(n) { return n.toFixed(1); }
	function strokePath(stroke, letters) {
		var all = letters.all, em = letters.em, last = all.length - 1;
		function across(at) { var i = clamp(Math.floor(at), 0, last), l = all[i]; return at < 0 ? l.left + at * em : at > last + 1 ? l.right + (at - last - 1) * em : l.left + (l.right - l.left) * (at - i); }
		if (stroke.at !== undefined) {
			var x = across(stroke.at), y = all[clamp(Math.floor(stroke.at), 0, last)].middle;
			return curve(stroke.points.map(function (p) { return [x + p[0] * em, y + p[1] * em]; }));
		}
		// Between two points a letter or more apart there is one at every letter, so that each row has its own share.
		var rows = [], row = null, middle;
		function add(at, up) {
			var l = all[clamp(Math.floor(at), 0, last)];
			if (!row || Math.abs(l.middle - middle) > em / 2) { row = []; rows.push(row); middle = l.middle; }
			row.push([across(at), l.middle + up * em]);
		}
		stroke.points.forEach(function (p, i) {
			var from = i ? stroke.points[i - 1] : p, steps = Math.max(1, Math.ceil(Math.abs(p[0] - from[0])));
			for (var s = i ? 1 : steps; s <= steps; s++) add(from[0] + (p[0] - from[0]) * s / steps, from[1] + (p[1] - from[1]) * s / steps);
		});
		return rows.filter(function (r) { return r.length > 1; }).map(curve).join("");
	}
	// A highlighter's strokes are behind the words, a pen's over them.
	function drawStrokes(line, words, list) {
		line.querySelectorAll(":scope > .dr-strokes").forEach(function (el) { el.remove(); });
		var letters = lettersOf(line, words);
		if (!letters.all.length) return;
		["highlighter", "pen"].forEach(function (kind) {
			var paths = list.filter(function (s) { return s.tool === kind; }).map(function (s) { return '<path d="' + strokePath(s, letters) + '"/>'; }).join("");
			if (paths) line.insertAdjacentHTML("beforeend", '<svg class="dr-strokes ' + kind + '" style="--em:' + px(letters.em) + 'px" aria-hidden="true">' + paths + '</svg>');
		});
	}
	function drawnLine() { return cols.querySelector(".ap-line"); }
	function drawOnDevice() {
		var line = drawnLine();
		line.classList.add("drawn");
		drawStrokes(line, [].slice.call(line.querySelectorAll(".ap-seg > span")), strokes);
		sv.querySelectorAll(".dr-bar [data-tool]").forEach(function (el) { el.classList.toggle("on", el.dataset.tool === tool); });
		sv.querySelectorAll(".dr-bar [data-color]").forEach(function (el) { el.classList.toggle("on", el.dataset.color === (tool === "pen" ? "red" : "yellow")); });
		sv.querySelectorAll(".dr-undo").forEach(function (el) { el.classList.toggle("off", !strokes.length); });
	}
	// The loupe's line, drawn on with the pointer. A finger moving up or down scrolls the page, one moving sideways draws.
	function bindDrawing() {
		var line = $("dr-line"), words = [line.querySelector(".dr-words")];
		drawStrokes(line, words, strokes);
		line.addEventListener("pointerdown", function (e) {
			if (e.button || !e.isPrimary) return;
			var letters = lettersOf(line, words), all = letters.all, em = letters.em, points = [], box = line.getBoundingClientRect(), kind = tool;
			line.setPointerCapture(e.pointerId);
			// The letter nearest to a point, in the row nearest to it, and how far along it the point is.
			function placed(p) {
				var row = all.reduce(function (best, l) { return Math.abs(l.middle - p[1]) < Math.abs(best - p[1]) ? l.middle : best; }, all[0].middle), at = 0, near = Infinity;
				all.forEach(function (l, i) { var off = Math.max(l.left - p[0], p[0] - l.right, 0); if (Math.abs(l.middle - row) < em / 2 && l.right > l.left && off < near) { near = off; at = i; } });
				var l = all[at], along = (p[0] - l.left) / (l.right - l.left);
				return [at === 0 && along < 0 ? (p[0] - l.left) / em : at === all.length - 1 && along > 1 ? at + 1 + (p[0] - l.right) / em : at + clamp(along, 0, 1), (p[1] - row) / em];
			}
			function stroke() {
				var xs = points.map(function (p) { return p[0]; }), ys = points.map(function (p) { return p[1]; });
				var left = Math.min.apply(null, xs), right = Math.max.apply(null, xs), middle = [(left + right) / 2, (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2], at = placed(middle);
				var word = clamp(Math.floor(at[0]), 0, all.length - 1), from = word, to = word;
				while (from > 0 && drawnText.charAt(from - 1) !== " ") from--;
				while (to < all.length - 1 && drawnText.charAt(to + 1) !== " ") to++;
				if (left < all[from].left - em * 0.8 || right > all[to].right + em * 0.8) return { tool: kind, points: points.map(placed) };
				var x = all[word].left + (all[word].right - all[word].left) * clamp(at[0] - word, 0, 1);
				return { tool: kind, at: word + clamp(at[0] - word, 0, 0.999), points: points.map(function (p) { return [(p[0] - x) / em, (p[1] - all[word].middle) / em]; }) };
			}
			function move(ev) {
				if (ev.pointerId !== e.pointerId) return;
				var p = [ev.clientX - box.left, ev.clientY - box.top], last = points[points.length - 1];
				if (last && Math.hypot(p[0] - last[0], p[1] - last[1]) < 2) return;
				points.push(p);
				if (points.length > 2) drawStrokes(line, words, strokes.concat(stroke()));
			}
			function end(ev) {
				if (ev.pointerId !== e.pointerId) return;
				["pointermove", "pointerup", "pointercancel"].forEach(function (name) { line.removeEventListener(name, name === "pointermove" ? move : end); });
				if (ev.type === "pointerup" && points.length > 2) { strokes.push(stroke()); drawOnDevice(); }
				refreshLoupe();
			}
			move(e);
			line.addEventListener("pointermove", move); line.addEventListener("pointerup", end); line.addEventListener("pointercancel", end);
		});
	}

	// ---------- The audience screen ----------
	// The words of the page the player is on, on a television beside the player's own screen: black on white, or white on
	// black where the page is dark, each as the app can have it (AudienceColors.kt), as large as
	// they fit (FitAudiencePage.kt, AudienceRowStyle.kt), the song's title over its first page. The song is shown without
	// its chord grid, sheet music, and tab there, as the Preferences can have it, so that every page has words to sing.
	var tv = d.createElement("div"), tvShown = "", tvSize = 0, pen2d = d.createElement("canvas").getContext("2d");
	tv.className = "tv"; tv.setAttribute("aria-hidden", "true"); tv.innerHTML = '<div class="tv-face"><div class="tv-page" dir="ltr"></div></div>';
	device.appendChild(tv);
	function inTab(tab) { return !!current && current.dataset.key === "read" && current.dataset.tab === tab; }
	function wordsOnPage() {
		var box = cols.getBoundingClientRect(), k = box.width / cols.offsetWidth || 1, from = (cols.clientWidth + gapOf()) * page, to = from + cols.clientWidth;
		function isOn(el) { var r = el.getBoundingClientRect(), x = ((r.left + r.right) / 2 - box.left) / k; return r.width > 0 && x >= from && x <= to; }
		return [].map.call(cols.querySelectorAll(".sv-sec:not(.sv-wordless)"), function (sec) {
			var lines = [].filter.call(sec.querySelectorAll(".ap-line"), isOn).map(function (l) { return [].map.call(l.querySelectorAll(".ap-seg > span"), function (s) { return s.textContent; }).join("").trim(); });
			return lines.length || isOn(sec.querySelector(".ap-pill")) ? { name: sec.querySelector(".ap-pill").textContent, lines: lines } : null;
		}).filter(Boolean);
	}
	function widthOf(text, weight) { pen2d.font = weight + " 100px Inter, sans-serif"; return pen2d.measureText(text).width / 100; }
	function drawAudience(turned) {
		var parts = wordsOnPage(), first = page === 0, says = JSON.stringify([parts, first]);
		if (!parts.length || says === tvShown) return;
		tvShown = says;
		// A screen of 16 by 9, measured in hundredths of its height.
		var W = 1600 / 9, H = 100, title = Math.min(H / 26, W / 30), titleRoom = H * 0.035 + title * 1.7;
		var width = W * 0.91 * 0.99, height = H - (first ? titleRoom + H * 0.05 : H * 0.1), best = null;
		parts.forEach(function (p) {
			p.width = Math.max.apply(null, [widthOf(p.name, 700) / 2].concat(p.lines.map(function (l) { return widthOf(l, 500); })));
			p.height = 0.76 + 1.26 * p.lines.length;
		});
		// As many columns as let the text be largest, each section whole.
		for (var n = 1; n <= Math.min(3, parts.length); n++) {
			var per = Math.ceil(parts.length / n), columns = [];
			for (var i = 0; i < parts.length; i += per) columns.push(parts.slice(i, i + per));
			var wide = columns.reduce(function (sum, c) { return sum + Math.max.apply(null, c.map(function (p) { return p.width; })); }, 1.6 * (columns.length - 1));
			var tall = Math.max.apply(null, columns.map(function (c) { return c.reduce(function (sum, p) { return sum + p.height; }, 0.75 * (c.length - 1)); }));
			var size = Math.min(width / wide, height / tall, H * 0.105), rating = size * Math.pow(0.96, n - 1);
			if (!best || rating > best.rating) best = { size: size, rating: rating, columns: columns };
		}
		// A song keeps to one size where the page nearly fits it.
		if (turned && tvSize && tvSize <= best.size && tvSize >= best.size * 0.88) best.size = tvSize;
		tvSize = best.size;
		var el = tv.querySelector(".tv-page"), html = (first ? '<p class="tv-title" style="font-size:' + title.toFixed(2) + 'cqh"><b>' + esc(meta.title) + '</b> ' + esc(meta.artist) + '</p>' : '') +
			'<div class="tv-words" style="font-size:' + best.size.toFixed(2) + 'cqh">' + best.columns.map(function (c) {
				return '<div>' + c.map(function (p) { return '<div class="tv-part"><h6>' + esc(p.name) + '</h6>' + p.lines.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join("") + '</div>'; }).join("") + '</div>';
			}).join("") + '</div>';
		el.getAnimations && el.getAnimations().forEach(function (a) { a.cancel(); });
		if (!turned || reduced.matches || !el.animate) { el.innerHTML = html; return; }
		// One page is gone before the next one comes (AudiencePageTurn.kt).
		el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 110 }).onfinish = function () {
			el.innerHTML = html;
			el.animate([{ opacity: 0, transform: "translateY(1.2%)" }, { opacity: 1, transform: "none" }], { duration: 210, easing: "cubic-bezier(.4,0,.2,1)" });
		};
	}
	// The step button the loupe stands for; on a narrow window the television is over it.
	function nextPage() { return narrowQuery.matches ? null : sv.querySelector(".sv-page .st.dn"); }
	function pageName() { return UI.print_page.replace("%1$d", page + 1).replace("%2$d", pageCount()); }
	function turnPage(by) { var n = pageCount(); page = (page + by + n) % n; showPage(true); }

	// ---------- Page turns ----------
	var page = 0;
	function gapOf() { return parseFloat(getComputedStyle(cols).columnGap) || 0; }
	function pageCount() { var g = gapOf(); return Math.max(1, Math.round((cols.scrollWidth + g) / (cols.clientWidth + g))); }
	// The page's columns as the app sets them (SongGridSearch.kt): as many as fit at 384 dp each, none wider than 560 dp,
	// both scaled by the text size, and the block of them centered in the room. The staff is engraved for such a column.
	var clip = cols.parentNode;
	function frameIn(clip, W, ts) {
		var n = Math.max(1, Math.floor((W + 16) / (384 * ts + 16))), column = Math.min((W - 16 * (n - 1)) / n, 560 * ts);
		var block = n * column + 16 * (n - 1), side = (W - block) / 2;
		clip.style.width = side < 1 ? "" : "calc(var(--u) * " + block.toFixed(1) + ")";
		clip.style.marginInlineStart = side < 1 ? "" : "calc(var(--u) * " + (side - 12).toFixed(1) + ")";
		return staffFor(column / ts);
	}
	function framePage() {
		clip.style.width = clip.style.marginInlineStart = "";
		var u = sv.clientWidth / (parseFloat(getComputedStyle(screen).getPropertyValue("--logical")) || 1), ts = parseFloat(sv.style.getPropertyValue("--ts")) || 1;
		if (!u || !clip.clientWidth) return;
		var width = frameIn(clip, clip.clientWidth / u - 12, ts);
		if (width !== staffWidth) { staffWidth = width; drawStaff($("sv-staff"), width); }
	}
	// A page with room to spare stands as one block, 45% of the room above it (SectionGrid.kt), since exact centering reads low.
	// The rectangles are measured as drawn, scaled down while the laptop is on its way out of the hero, and the room is not.
	function pageDrop() {
		var box = cols.getBoundingClientRect(), k = box.width / cols.offsetWidth || 1, from = (cols.clientWidth + gapOf()) * page, to = from + cols.clientWidth, bottom = 0;
		[].forEach.call(cols.querySelectorAll(".sv-sec"), function (sec) {
			[].forEach.call(sec.getClientRects(), function (r) { var x = ((r.left + r.right) / 2 - box.left) / k; if (x >= from && x <= to && r.height) bottom = Math.max(bottom, (r.bottom - box.top) / k); });
		});
		var spare = cols.clientHeight - bottom;
		return bottom && spare > 12 ? Math.round(spare * 0.45) : 0;
	}
	// A section never leaves its head alone at the foot of a column: Safari does not keep the two together when asked to
	// (break-after), so a section whose first line is in another column than its head starts in that column.
	function keepHeads(list) {
		var secs = [].slice.call(list.querySelectorAll(".sv-sec"));
		secs.forEach(function (sec) { sec.style.breakBefore = ""; var grid = sec.querySelector(".ap-grid"); if (grid) grid.classList.remove("broken"); });
		secs.forEach(function (sec) {
			var head = sec.querySelector(".ap-pill"), first = sec.querySelector(".ap-gbar, .sv-staff > svg, .tab, .ap-line");
			function parted() { return head && first && first.getBoundingClientRect().left > head.getBoundingClientRect().right; }
			if (parted()) sec.style.breakBefore = "column";
			// A chord grid too tall for a page with its head goes on in the next column between two of its rows. Safari would
			// leave the head alone, or, where the grid is taller than the page by itself, cut through a row.
			var grid = sec.querySelector(".ap-grid");
			if (!grid || !parted() && grid.getClientRects().length < 2) return;
			grid.style.setProperty("--gw", (parseFloat(getComputedStyle(first).width) / parseFloat(getComputedStyle(grid).fontSize)).toFixed(3) + "em");
			grid.classList.add("broken");
		});
	}
	function showPage(turned) {
		// The audience's page turns with the player's, so there the text is large enough for the song to have a second one,
		// and a size up from the usual one, as for reading off a stand, where the screen is tall enough for it.
		if (inTab("audience")) audienceSizes.slice(screen.dataset.low === "1" ? 0 : 1).some(function (ts) { sv.style.setProperty("--ts", ts); setPages(); return pageCount() > 1; });
		else setPages();
		var n = pageCount();
		// The line drawn on stays in sight as the song is set anew, unless the visitor turned its page.
		if (inTab("draw") && turned !== true) page = pageOf(drawnLine());
		page = Math.min(page, n - 1);
		var drop = pageDrop();
		cols.style.transform = page || drop ? "translate(" + (-(cols.clientWidth + gapOf()) * page) + "px," + drop + "px)" : "";
		$("sv-page").innerHTML = stepperHTML(n, page);
		if (inTab("draw")) drawOnDevice();
		if (inTab("audience")) { drawAudience(turned === true); if ($("lv-page")) $("lv-page").textContent = pageName(); if (loupeTarget) loupeTarget = nextPage(); placeLoupe(); }
	}
	function pageOf(el) {
		var box = cols.getBoundingClientRect(), k = box.width / cols.offsetWidth || 1;
		return Math.max(0, Math.floor((el.getBoundingClientRect().left - box.left) / k / (cols.clientWidth + gapOf()) + 0.01));
	}
	var audienceSizes = [1, 1.1, 1.25, 1.6, 2, 2.5];
	function setPages() {
		framePage();
		// A song read whole on one page keeps its sections whole, its columns evened out; one that is stepped through
		// is set like a magazine, its columns filled and its sections running on.
		cols.classList.remove("even"); cols.classList.add("whole");
		if (pageCount() > 1) cols.classList.remove("whole");
		else { cols.classList.add("even"); if (pageCount() > 1 || cols.scrollHeight > cols.clientHeight + 1) cols.classList.remove("even"); }
		keepHeads(cols);
	}

	// ---------- Sound: the app's own, rendered from its engine (tour-sound.sh) ----------
	// The band is a recording of what the app plays for the song's intro, in each style and transposition: a loop with a
	// second of itself on either side, so that it repeats seamlessly whatever the decoder adds at its start. The metronome
	// is the app's click, its accented and plain beats, scheduled on the audio clock. Nothing is fetched or heard until
	// the visitor presses a play button, which is also what lets a browser start the audio.
	var audio = null, buffers = {}, LOOP_PAD = 1;
	function sound() {
		if (!audio) {
			var AC = window.AudioContext || window.webkitAudioContext;
			if (!AC) return null;
			audio = new AC();
		}
		// Suspended, or, on an iPhone after a call or another app's sound, interrupted.
		if (audio.state !== "running") audio.resume();
		return audio;
	}
	function loadSound(name) {
		// A recording that did not arrive is asked for again the next time.
		if (!buffers[name]) buffers[name] = fetch(ASSETS + "sound/" + name).then(function (r) { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
			.then(function (data) { return audio.decodeAudioData(data); })
			.catch(function (error) { delete buffers[name]; throw error; });
		return buffers[name];
	}
	// The recordings' transpositions are -5 to +6 semitones: any other is one of them an octave away.
	function loopName() { return styles[styleNo].id + (((offset + 5) % 12 + 12) % 12 - 5) + ".m4a"; }
	var band = null, bandSession = 0;
	function startBand(then) {
		var session = ++bandSession, loop = gridBars.length * gridRepeat * beatsPerBar * 60 / songTempo;
		if (!sound()) { then(); return; }
		loadSound(loopName()).then(function (buffer) {
			if (session !== bandSession) return;
			band = audio.createBufferSource(); band.buffer = buffer;
			band.loop = true; band.loopStart = LOOP_PAD; band.loopEnd = LOOP_PAD + loop;
			band.connect(audio.destination); band.start(audio.currentTime + 0.02, LOOP_PAD);
			then();
		}, function () { if (session === bandSession) then(); });
	}
	function stopBand() { bandSession++; if (band) { band.stop(); band.disconnect(); band = null; } }
	var clickTimer = null, nextClick = 0, clickBeat = 0;
	function setClicking(on) {
		clearInterval(clickTimer); clickTimer = null;
		if (!on || !sound()) return;
		Promise.all([loadSound("click-accent.wav"), loadSound("click.wav")]).then(function (clicks) {
			if (!metroOn || clickTimer) return;
			nextClick = audio.currentTime + 0.05; clickBeat = 0;
			clickTimer = setInterval(function () {
				while (nextClick < audio.currentTime + 0.12) {
					// A beat the page was too busy to schedule is skipped: started late, all of those would sound at once.
					if (nextClick > audio.currentTime - 0.05) {
						var source = audio.createBufferSource(); source.buffer = clicks[clickBeat === 0 ? 0 : 1];
						source.connect(audio.destination); source.start(nextClick);
					}
					nextClick += 60 / bpm; clickBeat = (clickBeat + 1) % beatsPerBar;
				}
			}, 25);
		}, function () {});
	}

	// ---------- The backing's playhead, shared by the song's grid and the Groovebox ----------
	var playing = false, tickNo = 0, timer = null;
	var gridCells = screen.querySelectorAll(".sv-bar-cell, .gb-bar");
	function tick() {
		var bar = Math.floor(tickNo / pattern.res) % gridBars.length, step = tickNo % pattern.steps;
		gridCells.forEach(function (c) { c.classList.toggle("now", +c.dataset.bar === bar); });
		stepCells.forEach(function (c) { c.classList.toggle("now", +c.dataset.step === step); });
		// The bar fills as its beats are heard, and the section's head counts its passes.
		var done = Math.floor(tickNo / pattern.res), pass = Math.floor(done / gridBars.length) % gridRepeat;
		$("gb").style.setProperty("--p", ((tickNo % pattern.res + 1) / pattern.res * 100) + "%");
		$("gb-sec").style.setProperty("--p", ((done % gridBars.length + 1) / gridBars.length * 100) + "%");
		$("gb-pass").textContent = UI.backing_section_pass.replace("%1$d", pass + 1).replace("%2$d", gridRepeat);
		tickNo++;
	}
	function setPlaying(on) {
		playing = on; clearInterval(timer);
		screen.classList.toggle("playing", on); $("gb").classList.toggle("playing", on); $("gb").style.setProperty("--beat", (60 / songTempo) + "s");
		if (!on) $("gb-pass").textContent = gridRepeat > 1 ? UI.backing_section_passes.replace("%1$d", gridRepeat) : "";
		screen.querySelectorAll(".gb-play, .sv-gridplay").forEach(function (p) { p.innerHTML = APP.icon(on ? "stop" : "play"); });
		// The dock's tempo chip ends in the stop mark while the song's backing sounds.
		screen.querySelectorAll(".ap-tempo .pl").forEach(function (p) { p.innerHTML = APP.icon(on ? "stop" : "metronome_body"); });
		sv.classList.toggle("ticking", on || (sheet === "metronome" && metroOn));
		// The playhead starts with the band, once its recording has arrived.
		if (on) startBand(function () { if (!playing) return; clearInterval(timer); tick(); timer = setInterval(tick, 60000 / songTempo / (pattern.res / beatsPerBar)); });
		else { stopBand(); tickNo = 0; gridCells.forEach(function (c) { c.classList.remove("now"); }); stepCells.forEach(function (c) { c.classList.remove("now"); }); }
		refreshLoupe();
	}

	// ---------- Taps inside the device: only what the chapter shows ----------
	screen.addEventListener("click", function (e) {
		var t = e.target, key = current && current.dataset.key;
		// A tap on the song's top half steps back a page, on its bottom half forward, as the step buttons do; the last page
		// goes on to the first, so that the tour can be stepped through again.
		if (key === "read" && !inTab("draw")) {
			var cl = t.closest(".sv-clip"), by = t.closest(".st.up") ? -1 : t.closest(".st.dn") ? 1 : 0;
			if (!by && cl) { var r = cl.getBoundingClientRect(); by = e.clientY < r.top + r.height / 2 ? -1 : 1; }
			if (by && (by > 0 || page)) { turnPage(by); if (inTab("audience")) say(pageName()); }
		}
		if (key === "tools") {
			var ch = t.closest("b.c");
			if (ch) { if (songChords.indexOf(ch.dataset.c) !== -1) selectedChord = ch.dataset.c; renderShapes(); walkTo(byKey.tools, "chords"); }
			var card = t.closest(".cs-shape");
			if (card) { var cm = /^([A-G])(.*)$/.exec(selectedChord); picked[(idx[cm[1]] + offset + 24) % 12 + cm[2]] = +card.dataset.i; renderShapes(); }
		}
		if (key === "tools" && t.closest("#mt-play")) { setMetro(!metroOn); refreshLoupe(); }
		if (key === "backing") {
			if (t.closest(".gb-play, .sv-gridplay")) setPlaying(!playing);
			var cell = t.closest(".gb-cell");
			if (cell) cycleStep(cell);
			if (t.closest("#gb-style")) setStyle(styleNo + 1);
		}
	});

	// ---------- The loupe ----------
	// What a chapter lets the visitor try, magnified, under that chapter's copy: a ring marks its place in the device, and a
	// wire runs from one to the other. Every chapter keeps its own, so the copy never jumps as chapters change.
	var ring = $("ring"), wire = $("wire"), wireLine = $("wire-line"), loupeTarget = null, loupeEl = null, loupeBare = false, loupes = {};
	chapters.forEach(function (ch) {
		var el = d.createElement("div"); el.className = "loupe"; el.hidden = true;
		var panels = ch.querySelectorAll(".panel"), before = panels.length ? panels[panels.length - 1] : ch.querySelector(".lead");
		ch.insertBefore(el, before.nextSibling);
		loupes[ch.dataset.key] = el;
	});
	// What each button does, for a screen reader, which would otherwise read only its sign.
	var actNames = { "size-": "smaller", "size+": "larger", "key-": "transpose-down", "key+": "transpose-up", "bpm-": "slower", "bpm+": "faster", "hz-": "pitch-lower", "hz+": "pitch-higher", "style-": "style-previous", "style+": "style-next", "rep-": "times-fewer", "rep+": "times-more", "page-": "page-previous", "page+": "page-next" };
	function lbtn(act, label, cls, name) {
		name = name || (actNames[act] && word(actNames[act]));
		return '<button type="button" class="lbtn' + (cls ? " " + cls : "") + '" data-act="' + act + '"' + (name ? ' aria-label="' + name + '"' : '') + '>' + label + '</button>';
	}
	function loupeSpec(ch) {
		var key = ch.dataset.key, tab = ch.dataset.tab;
		// Where the song's dock is under it rather than beside it, a tool's sheet covers the dock it opens from: the ring
		// then marks the same control inside the sheet. The scales sheet covers the bar of scales on every screen.
		// On a low screen a sheet covers the dock wherever it is, and there, or on a phone's, the song's bar as well.
		var low = screen.dataset.low === "1", covered = low || screen.dataset.dock !== "panel", barCovered = low || screen.dataset.nav === "bar";
		if (key === "editor" && tab === "parts") return { key: "parts", target: screen.querySelector(".ed .ae-intro"), html: '<p class="loupe-label">' + UI.backing_section_times + '</p><div class="loupe-row">' + lbtn("rep-", "−") + '<span class="lval">' + esc(UI.song_editor_section_intro) + '<small>' + ui("backing_section_passes", edRepeat) + '</small></span>' + lbtn("rep+", "+") + '</div>' };
		if (key === "editor" && tab === "styles") return { key: "styles", target: screen.querySelector(".ed .ae-style"), wide: true, html: '<p class="loupe-label">' + UI.backing_style + ' · ' + esc(UI.song_editor_section_intro) + '</p><div class="lchips">' + edStyles().map(function (name, i) { return '<button type="button" data-act="style" data-i="' + i + '" aria-pressed="' + (i === edStyle) + '">' + esc(name) + '</button>'; }).join("") + '</div>' };
		if (key === "editor" && tab === "sync") return { key: "sync", target: $("ed-save"), html: '<p class="loupe-label">' + word("sync-try") + '</p><div class="loupe-row">' + lbtn("sync", UI.save, "primary") + '</div>' };
		if (key === "editor") return { key: "editor", target: $("ed-line1"), wide: true, html: '<p class="loupe-label">' + word("drag") + '</p><div class="ld-line" id="ld-line"></div>', bind: bindEditor };
		if (key === "read" && tab === "size") return { key: "size", target: sv.querySelector(".sv-size"), html: '<p class="loupe-label">' + UI.song_details_text_size + '</p><div class="loupe-row">' + sizeButton(-1) + '<span class="lval" id="lv">' + sizeName() + '<small>' + textCols() + '</small></span>' + sizeButton(1) + '</div>' };
		if (key === "read" && tab === "draw") return { key: "draw", target: sv.querySelector('.dr-bar [data-tool="' + tool + '"]'), wide: true, bare: true, bind: bindDrawing, html: '<p class="loupe-label">' + word("draw") + '</p><div class="dr-line" id="dr-line" dir="ltr" role="img" aria-label="' + (strokes.length ? word("draw-line", { line: esc(drawnText) }) : esc(drawnText)) + '" style="--ts:' + textSizes[sizeIndex] + '"><span class="dr-words">' + esc(drawnText) + '</span></div>' +
			'<div class="loupe-row dr-row"><span>' + [["pen", "draw", UI.drawing_pen], ["highlighter", "highlighter", UI.drawing_highlighter]].map(function (t) { return '<button type="button" class="lbtn" data-act="' + t[0] + '" aria-label="' + esc(t[2]) + '" aria-pressed="' + (tool === t[0]) + '">' + APP.icon(t[1]) + '</button>'; }).join("") +
			'<button type="button" class="lbtn" data-act="undo" aria-label="' + esc(UI.song_editor_undo) + '" aria-disabled="' + !strokes.length + '">' + APP.icon("undo") + '</button></span><span>' + sizeButton(-1) + '<b class="dr-size">' + sizeName() + '</b>' + sizeButton(1) + '</span></div>' };
		if (key === "read") return { key: "audience", target: nextPage(), html: '<p class="loupe-label">' + word("turn-page") + '</p><div class="loupe-row">' + lbtn("page-", "‹") + '<span class="lval" id="lv-page">' + pageName() + '</span>' + lbtn("page+", "›") + '</div>' };
		if (key === "tools" && tab === "chords") return { key: "key", target: sv.querySelector(barCovered ? ".sheet.chords .cs-t" : ".sv-key"), html: '<p class="loupe-label">' + word("transpose") + '</p><div class="loupe-row">' + lbtn("key-", "−") + '<span class="lval">' + ui("song_details_dock_key_short", '<b>' + nameOf(keyIndex()) + '</b>') + '<small>' + (offset ? word("written-in", { key: keyName(meta.key) }) : word("as-written")) + '</small></span>' + lbtn("key+", "+") + '</div>' +
			'<p class="loupe-label" style="margin-top:14px">' + word("chords-as") + '</p><div class="lchips three">' + notations.map(function (n) { return '<button type="button" data-act="notation" data-n="' + n[0] + '" aria-pressed="' + (n[0] === chordNotation) + '">' + n[1] + '</button>'; }).join("") + '</div>' };
		if (key === "tools" && tab === "scales") return { key: "scales", target: sv.querySelector(".sheet.scales .cs-t"), wide: true, html: '<p class="loupe-label">' + word("scales-fit") + '</p><div class="lchips">' + scaleDefs().map(function (s, i) { return '<button type="button" data-act="scale" data-i="' + i + '" aria-pressed="' + (i === scaleKind) + '">' + s.name + '</button>'; }).join("") + '</div>' };
		if (key === "tools" && tab === "metronome") return { key: "metro", target: sv.querySelector(covered ? ".sheet.metronome .cs-step" : ".sv-dock"), html: '<p class="loupe-label">' + UI.metronome + '</p><div class="loupe-row">' + lbtn("bpm-", "−") + '<span class="lval">' + bpm + '<small>' + songTime + ' · BPM</small></span>' + lbtn("bpm+", "+") + '</div><div class="loupe-row" style="margin-top:12px"><span class="lbeats"><i></i><i></i><i></i></span>' + lbtn("metro", metroOn ? "■" : "▶", "primary", word(metroOn ? "metronome-stop" : "metronome-start")) + '</div>', after: function (el) { el.classList.toggle("ticking-l", metroOn); } };
		if (key === "tools" && tab === "tuner") return { key: "tuner", target: covered ? sv.querySelector(".tn-ref .cs-step") : $("ap-tuner"), html: '<p class="loupe-label">' + word("reference-pitch") + '</p><div class="loupe-row">' + lbtn("hz-", "−") + '<span class="lval">A4 = <b>' + refHz + '</b> Hz<small dir="ltr">415–466 Hz</small></span>' + lbtn("hz+", "+") + '</div>' };
		if (key === "backing") return { key: "backing", target: screen.querySelector(tab === "style" ? ".gb-play" : ".sv-gridplay"), html: '<p class="loupe-label">' + UI.backing + '</p><div class="loupe-row">' + lbtn("play", playing ? "■ " + word("stop") : "▶ " + word("play"), "primary") + '<span class="lval">' + esc(styles[styleNo].name) + '<small>' + songTime + ' · ' + ui("song_details_tempo", songTempo) + '</small></span></div><div class="loupe-row" style="margin-top:12px">' + lbtn("style-", "‹") + '<span class="lval"><small>' + word("style-count", { style: UI.backing_style, n: styleNo + 1, total: styles.length, time: songTime }) + '</small></span>' + lbtn("style+", "›") + '</div>' };
		// The code is there from the start, so that the copy keeps its place; the ring finds it once the device shows its own.
		return null;
	}
	function sizeButton(by) {
		var end = sizeIndex === (by < 0 ? 0 : largestSize());
		return lbtn(by < 0 ? "size-" : "size+", '<bdi dir="ltr">' + (by < 0 ? "A−" : "A+") + '</bdi>').replace("<button ", '<button aria-disabled="' + end + '" ');
	}
	// On a phone held sideways that is low even for one, the largest text would part a section's name from its first line.
	function largestSize() { return textSizes.length - (ownMode() && ownWindow().h < 400 ? 2 : 1); }
	// A window turned or resized may have room for a smaller one only.
	function fitSize() {
		if (sizeIndex > largestSize()) { sizeIndex = largestSize(); page = 0; applySize(); }
		if (inTab("draw") || inTab("size")) refreshLoupe(true);
	}
	function sizeName() { return Math.round(textSizes[sizeIndex] * 100) + "%"; }
	function say(text) { $("said").textContent = text; }
	function textCols() { return word(textSizes[sizeIndex] === 1 ? "columns-fit" : "columns-fewer"); }
	var metroOn = false;
	// The click and the beats that light with it start together, from the bar's first beat.
	function setMetro(on) {
		metroOn = on;
		sv.classList.remove("ticking"); void sv.offsetWidth;
		sv.classList.toggle("ticking", metroOn || playing);
		$("mt-play").innerHTML = APP.icon(metroOn ? "stop" : "play");
		setClicking(metroOn);
	}
	// A browser slows the timers of a page that is out of sight, so the sound stops rather than falter.
	d.addEventListener("visibilitychange", function () {
		if (!d.hidden) return;
		if (playing) setPlaying(false);
		if (metroOn) { setMetro(false); refreshLoupe(); }
	});
	d.querySelector(".tour-copy").addEventListener("click", function (e) {
		var b = e.target.closest(".loupe [data-act]"); if (!b || b.closest(".chapter") !== current) return;
		var a = b.dataset.act;
		if (a === "size-" || a === "size+") { sizeIndex = clamp(sizeIndex + (a === "size+" ? 1 : -1), 0, largestSize()); page = 0; applySize(); say(inTab("draw") ? WORDS["draw-stays"].replace("{size}", sizeName()) : sizeName()); }
		if (a === "pen" || a === "highlighter") { tool = a; drawOnDevice(); }
		if (a === "undo") { strokes.pop(); drawOnDevice(); }
		if (a === "page-" || a === "page+") { turnPage(a === "page+" ? 1 : -1); say(pageName()); }
		if (a === "key-" || a === "key+") { offset = clamp(offset + (a === "key+" ? 1 : -1), -11, 11); retranspose(); }
		if (a === "notation") { chordNotation = b.dataset.n; retranspose(); }
		if (a === "scale") { scaleKind = +b.dataset.i; renderScale(); }
		if (a === "bpm-" || a === "bpm+") setBpm(bpm + (a === "bpm+" ? 4 : -4));
		if (a === "metro") setMetro(!metroOn);
		if (a === "hz-" || a === "hz+") { refHz = clamp(refHz + (a === "hz+" ? 1 : -1), 415, 466); $("tuner-ref").textContent = ui("tuner_reference_pitch_value", refHz); }
		if (a === "play") setPlaying(!playing);
		if (a === "rep-" || a === "rep+") { edRepeat = clamp(edRepeat + (a === "rep+" ? 1 : -1), 1, 8); renderEdParts(); }
		if (a === "style") { edStyle = +b.dataset.i; renderEdParts(); }
		// Saving sends the line to the phone; one left as it was is put right first, so that the phone has a change to show.
		if (a === "sync") { if (lineSource(edLine) === edSaved) { edFix.at = edHome; renderEdLine(); } saveEdit(); }
		if (a === "style-" || a === "style+") setStyle(styleNo + (a === "style+" ? 1 : -1));
		refreshLoupe();
	});
	function applySize() {
		var ts = textSizes[sizeIndex];
		sv.style.setProperty("--ts", ts);
		requestAnimationFrame(function () { showPage(); placeLoupe(); });
	}
	// A chapter's loupe, drawn again. The editor's keeps its line while a chord is being dragged unless forced.
	function renderLoupe(ch, force) {
		var el = loupes[ch.dataset.key], spec = loupeSpec(ch);
		if (!spec) { el.hidden = true; el.dataset.k = ""; return null; }
		if (spec.key === "editor" && el.dataset.k === "editor" && !force) return spec;
		// The control a click came from is drawn again with the rest: give it the focus back, for the keyboard.
		var act = el.contains(d.activeElement) && d.activeElement.dataset.act;
		el.hidden = false; el.dataset.k = spec.key;
		el.classList.toggle("wide", !!spec.wide);
		el.innerHTML = spec.html;
		if (spec.bind) spec.bind();
		if (spec.after) spec.after(el);
		if (act) { var again = el.querySelector('[data-act="' + act + '"]'); if (again) again.focus({ preventScroll: true }); }
		return spec;
	}
	function refreshLoupe(force) {
		var spec = current && renderLoupe(current, force);
		var tied = spec && spec.target && spec.ready !== false && morphT >= 0.98;
		loupeTarget = tied ? spec.target : null; loupeBare = !!(spec && spec.bare); loupeEl = tied ? loupes[current.dataset.key] : null;
		ring.classList.toggle("on", !!tied);
		if (!tied) wire.classList.remove("on");
		placeLoupe();
	}
	// A place is written only when it has changed, so a frame in which nothing moved leaves the page's layout alone.
	function put(el, name, value) { value = Math.round(value * 2) / 2 + "px"; if (el.style[name] !== value) el.style[name] = value; }
	// Where something that floats over the device stands, by a transform, which moves it without laying the page out.
	function putAt(el, x, y) { var at = Math.round(x * 2) / 2 + "px " + Math.round(y * 2) / 2 + "px"; if (el.dataset.at !== at) { el.dataset.at = at; el.style.translate = at; } }
	function putVar(el, name, value) { value = Math.round(value * 2) / 2 + "px"; if (el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value); }
	function placeLoupe() {
		if (!loupeTarget) return;
		var c = col.getBoundingClientRect(), t = loupeTarget.getBoundingClientRect(), l = loupeEl.getBoundingClientRect(), pad = loupeBare ? 1 : 6, dv = screen.getBoundingClientRect();
		// The ring keeps to what the screen shows of its target.
		t = { left: Math.max(t.left, dv.left), top: Math.max(t.top, dv.top), right: Math.min(t.right, dv.right), bottom: Math.min(t.bottom, dv.bottom) };
		t.width = Math.max(0, t.right - t.left); t.height = Math.max(0, t.bottom - t.top);
		// On a narrow window the ring is drawn inside the screen's frame, never across it.
		var r = { left: t.left - pad, top: t.top - pad, right: t.right + pad, bottom: t.bottom + pad };
		if (narrowQuery.matches) r = { left: Math.max(r.left, dv.left), top: Math.max(r.top, dv.top), right: Math.min(r.right, dv.right), bottom: Math.min(r.bottom, dv.bottom) };
		putAt(ring, r.left - c.left, r.top - c.top);
		put(ring, "width", Math.max(0, r.right - r.left)); put(ring, "height", Math.max(0, r.bottom - r.top));
		// A target scrolled out of the screen, as a short phone cuts off the bottom of a sheet, has no ring.
		var inside = t.width > 0 && t.height > 0;
		ring.classList.toggle("out", !inside);
		// Where the song is drawn on there is none: across it, it would look like a stroke.
		// The wire leaves the loupe's side and bends into the ring's, while the loupe is on screen.
		var seen = inside && !loupeBare && !narrowQuery.matches && l.bottom > 73 + 24 && l.top < innerHeight - 24;
		wire.classList.toggle("on", seen);
		if (!seen) return;
		var x1 = (rtl ? l.left - 2 : l.right + 2) - c.left, y1 = l.top + l.height / 2 - c.top;
		var x2 = (rtl ? t.right + pad + 3 : t.left - pad - 3) - c.left, y2 = t.top + t.height / 2 - c.top;
		var bend = Math.max(48, Math.abs(x2 - x1) * 0.5) * (rtl ? -1 : 1);
		var path = "M" + Math.round(x1) + " " + Math.round(y1) + "C" + Math.round(x1 + bend) + " " + Math.round(y1) + " " + Math.round(x2 - bend) + " " + Math.round(y2) + " " + Math.round(x2) + " " + Math.round(y2);
		if (path !== wirePath) wireLine.setAttribute("d", wirePath = path);
	}
	// The device scales and slides as chapters change: keep the ring and the phone on their targets until it settles.
	if (window.ResizeObserver) new ResizeObserver(function () { placeLoupe(); placeSync(); }).observe(screen);
	// The song is laid out for the size its page has, which the device reaches only once it has changed its shape.
	var pageWatch = null;
	if (window.ResizeObserver) new ResizeObserver(function () { clearTimeout(pageWatch); pageWatch = setTimeout(showPage, 80); }).observe(sv);
	device.addEventListener("transitionend", function (e) { if (e.propertyName.indexOf("--") === 0) return; placeLoupe(); placeSync(); });
	screen.addEventListener("transitionend", function () { placeLoupe(); placeSync(); });
	var wirePath = "", rtl = getComputedStyle(d.documentElement).direction === "rtl";
	function followLoupe(ms) { var end = performance.now() + ms; (function f() { placeLoupe(); placeCard(); if (performance.now() < end) requestAnimationFrame(f); }()); }

	// The editor's line in the loupe, drawn larger. As in the app, a chord at rest is plain text; dragging it hides it where it
	// was and carries a chip under the pointer, and on release it jumps to the nearest letter.
	function bindEditor() {
		var line = $("ld-line"), floating = null;
		function place() {
			line.innerHTML = edLine.text.split("").map(function (ch, i) { return '<span class="ch" data-i="' + i + '">' + esc(ch) + '</span>'; }).join("") + '<span class="ch end"></span>';
			var chars = [].slice.call(line.querySelectorAll(".ch"));
			edLine.chords.forEach(function (c) {
				var el = d.createElement("b");
				el.className = "ld-chord" + (c === edFix && c.at !== edHome ? " wrong" : "");
				el.textContent = tr(c.name);
				el.style.left = chars[c.at].offsetLeft + "px";
				line.appendChild(el);
				drag(el, c, chars);
			});
			renderEdLine(); requestAnimationFrame(placeLoupe);
		}
		function nearest(x, chars) {
			var best = 0, bd = 1e9;
			chars.forEach(function (s, i) { if (i >= edLine.text.length) return; var dd = Math.abs(s.offsetLeft - x); if (dd < bd) { bd = dd; best = i; } });
			return best;
		}
		function drag(el, c, chars) {
			el.addEventListener("pointerdown", function (e) {
				e.preventDefault(); el.setPointerCapture(e.pointerId);
				var start = e.clientX, left0 = el.offsetLeft;
				el.classList.add("held"); el.classList.remove("wrong");
				floating = d.createElement("span"); floating.className = "ld-float"; floating.textContent = el.textContent;
				floating.style.left = left0 + "px"; line.appendChild(floating);
				function move(ev) { floating.style.left = clamp(left0 + ev.clientX - start, 0, line.clientWidth - floating.offsetWidth) + "px"; }
				function up(ev) {
					el.removeEventListener("pointermove", move); el.removeEventListener("pointerup", up); el.removeEventListener("pointercancel", up);
					var target = nearest(left0 + ev.clientX - start, chars);
					if (!edLine.chords.some(function (o) { return o !== c && o.at === target; })) c.at = target;
					floating.remove(); floating = null;
					place();
				}
				el.addEventListener("pointermove", move); el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
			});
		}
		requestAnimationFrame(place);
	}

	// ---------- Sync: the saved line reaches the phone through the visitor's own cloud folder ----------
	// As the app does it: the upload runs a moment after Save, with only a thin progress bar while files move, and the phone,
	// watching the folder, updates the open song in place. Dropbox tells it within a few seconds; Google Drive is polled.
	var syncCard = d.createElement("div"), phoneLine = verses[0][0], syncTimers = [], syncShow = false;
	syncCard.className = "sync-card"; syncCard.setAttribute("aria-hidden", "true");
	col.appendChild(syncCard);
	function phoneHTML() {
		return '<p class="src-label">' + word("source-phone") + '</p><div class="sync-phone"><div class="sync-screen ap-song">' +
			'<div class="ap-bar"><span class="ap-ib">' + APP.icon("back") + '</span><span class="ap-cover" style="background-image:url(' + songCover + ')"></span><span class="ap-title"><b>' + esc(meta.title) + '</b><span>' + esc(meta.artist) + '</span></span></div>' +
			'<div class="sv-cols">' + sectionHead(UI.song_editor_section_verse + " 1") + '<div id="sync-lines">' + linesHTML() + '</div>' +
			// The song goes on past the foot of the phone's screen.
			verses.slice(1).map(function (v, i) { return '<div class="sv-sec">' + sectionHead(UI.song_editor_section_verse + " " + (i + 2)) + v.map(function (l) { return lyricLine(l); }).join("") + '</div>'; }).join("") + '</div></div></div>';
	}
	function linesHTML() { return [phoneLine].concat(verses[0].slice(1)).map(lyricLine).join(""); }
	function saveEdit() {
		edSaved = lineSource(edLine); renderEdLine();
		syncTimers.forEach(clearTimeout); syncTimers = [];
		var bar = $("ed-sync");
		syncTimers.push(setTimeout(function () { bar.classList.add("on"); syncShow = true; placeSync(); }, 1000));
		syncTimers.push(setTimeout(function () { syncShow = false; placeSync(); }, 7000));
		syncTimers.push(setTimeout(function () { bar.classList.remove("on"); }, 2100));
		syncTimers.push(setTimeout(function () {
			phoneLine = edSaved; $("sync-lines").innerHTML = linesHTML();
			var first = $("sync-lines").firstChild; first.classList.add("fresh");
			setTimeout(function () { first.classList.remove("fresh"); }, 1600);
		}, 3200));
	}
	function placeSync() {
		// The phone is beside the device under the Sync tab. On a narrow screen the loupe covers the device, so the phone
		// appears over it only while a save travels; elsewhere too, it shows while one does.
		var on = current && current.dataset.key === "editor" && morphT > 0.98 && (syncShow || (!narrowQuery.matches && current.dataset.tab === "sync"));
		syncCard.classList.toggle("over", narrowQuery.matches);
		syncCard.classList.toggle("on", !!on);
		if (!on) return;
		if (!syncCard.firstChild) syncCard.innerHTML = phoneHTML();
		var c = col.getBoundingClientRect(), dv = screen.getBoundingClientRect(), narrow = narrowQuery.matches;
		var w = narrow ? Math.min(c.width * 0.4, dv.height * 0.4) : clamp(dv.width * 0.24, 130, 190);
		putVar(syncCard, "--w", w);
		putAt(syncCard, narrow ? c.width - w - 8 : Math.min(dv.right - c.left - w * 0.5, c.width - w + 16), narrow ? dv.top - c.top + 8 : dv.top - c.top + dv.height * 0.42);
	}

	// ---------- Chapter 1: songs coming in from everywhere, one source after another ----------
	var srcOrder = ["doc", "web", "clip", "cho", "backup"], srcDur = { web: 10800, clip: 8700, doc: 8600, cho: 7500, backup: 9200 };
	var importTimers = [], importRunning = false, activeCard = null, cardState = "";
	// What the app shows of an import (feature-import-report and the song's preview): the Import screen while it reads or
	// writes, then the song as a preview with its Import card.
	function imBar(lead, title, sub, big, actions) {
		return '<div class="ap-bar"><span class="ap-ib">' + APP.icon(lead) + '</span>' + (big ? '<span class="xs-title"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span>' :
			'<span class="ap-title"><b>' + esc(title) + '</b><span>' + esc(sub) + '</span></span>') + (actions || "") + '</div>';
	}
	function imShow(html) { $("im").innerHTML = html; lib.classList.add("im-open"); }
	function imProgress(title, from, phase, count) {
		imShow(imBar("clear", title, ui("import_review_from", from), true) + '<div class="im-prog"><b id="im-phase" style="font-weight:400">' + phase + '</b><i id="im-barx"' + (count ? "" : ' class="any"') + '></i>' +
			(count ? '<small id="im-count"></small><span id="im-file"></span>' : "") + '<small>' + UI.import_progress_wait + '</small></div>');
	}
	// A song read whole on one page, as the app sets it (SongGridSearch.kt, SectionGrid.kt, SectionPlacement.kt): every
	// section in one piece, in the fewest columns that hold them, or in more where those fill the page more evenly; the
	// columns about equally tall, only as wide as their lines, and the room they leave shared out around them. Columns are
	// 384 to 560 dp wide, or down to 288 dp where only those hold the song and few of its lines wrap there. Says whether the
	// song fits a page at the text size [ts]; where it does not, its sections are left as they were, to be stepped through.
	function setWhole(c, ts) {
		$("im").style.setProperty("--ts", ts);
		var secs = [].slice.call(c.querySelectorAll(".sv-sec")), u = $("im").clientWidth / (parseFloat(getComputedStyle(screen).getPropertyValue("--logical")) || 1);
		// The clip's width holds the 12 dp the section names reach out by.
		var width = c.clientWidth / u, tall = c.clientHeight / u, gap = 16, between = 16 * ts;
		if (!u || !tall || !secs.length) return false;
		function measure(w) {
			c.style.width = w ? "calc(var(--u) * " + w + ")" : "max-content";
			return secs.map(function (sec) { return (w ? sec.offsetHeight : sec.offsetWidth) / u; });
		}
		c.classList.add("measured");
		var widest = measure(0), lines = secs.map(function (sec) { return sec.querySelectorAll(".ap-line").length; });
		var flat = secs.map(function (sec) { return sec.offsetHeight / u; }), best = null, before = null, fewest = null;
		function most(min) { return Math.min(secs.length, Math.max(1, Math.floor((width + gap) / (min * ts + gap)))); }
		// The song in [n] columns, split where they come closest to equally tall; null where that takes more than the page.
		function inColumns(n) {
			var w = Math.min((width - gap * (n - 1)) / n, 560 * ts), heights = measure(w.toFixed(2)), ideal = (heights.reduce(function (a, b) { return a + b + between; }, 0) - between) / n;
			var costs = [[{ cost: 0, starts: [] }]];
			for (var k = 1; k <= n; k++) {
				costs[k] = [];
				for (var end = k; end <= secs.length - (n - k); end++) {
					for (var start = end - 1, h = -between; start >= k - 1; start--) {
						h += heights[start] + between;
						if (h > tall) break;
						var from = costs[k - 1][start], cost = from && from.cost + (h - ideal) * (h - ideal);
						if (from && (!costs[k][end] || cost < costs[k][end].cost)) costs[k][end] = { cost: cost, starts: from.starts.concat(start) };
					}
				}
			}
			var found = costs[n][secs.length];
			if (!found) return null;
			var columns = found.starts.map(function (start, i) {
				var end = i < n - 1 ? found.starts[i + 1] : secs.length, h = -between, wide = 0;
				for (var s = start; s < end; s++) { h += heights[s] + between; wide = Math.max(wide, Math.min(w, Math.ceil(widest[s]) + 2)); }
				return { from: start, to: end, height: h, width: wide };
			});
			var filled = columns.reduce(function (sum, col) { return sum + col.width; }, gap * (n - 1)), height = Math.max.apply(null, columns.map(function (col) { return col.height; }));
			var wraps = heights.map(function (h, i) { return Math.max(0, Math.round((h - flat[i]) / (24 * ts))); });
			return { columns: columns, height: height, wraps: wraps, uneven: Math.abs(Math.log(filled / width) - Math.log(height / tall)) };
		}
		function sum(list) { return list.reduce(function (a, b) { return a + b; }, 0); }
		for (var n = 1; n <= most(384); n++) {
			var set = inColumns(n);
			if (!set) { if (best) break; continue; }
			if (!best) { best = fewest = before = set; continue; }
			if (sum(set.wraps) > sum(fewest.wraps) || set.uneven > before.uneven) break;
			before = set;
			if (set.uneven < best.uneven - 0.15) best = set;
		}
		for (; !best && n <= most(288); n++) {
			set = inColumns(n);
			if (set && sum(set.wraps.map(function (w, i) { return Math.min(w, lines[i]); })) * 4 <= sum(lines)) best = set;
		}
		c.classList.remove("measured"); c.style.width = "";
		if (!best) return false;
		// The columns stand together, up to 32 dp between two of them, and the room they leave is around them: what the
		// fullest one leaves is above and under them all, a little less of it above.
		var free = width - sum(best.columns.map(function (col) { return col.width; })), count = best.columns.length;
		c.style.setProperty("--gap", clamp(free / (count + 1), gap, 32).toFixed(2));
		c.style.setProperty("--drop", ((tall - best.height) * 0.45).toFixed(2));
		c.classList.add("set");
		best.columns.forEach(function (col) {
			var el = d.createElement("div");
			el.className = "im-col"; el.style.setProperty("--w", col.width.toFixed(2)); el.style.setProperty("--between", between.toFixed(2));
			secs.slice(col.from, col.to).forEach(function (sec) { el.appendChild(sec); });
			c.appendChild(el);
		});
		return true;
	}
	// A file's song opens as the song screen does, in preview: its sections paged in columns, the dock beside them with the
	// diagrams of its chords and its tempo, and the Import card where the pages end (ImportPreviewBar.kt).
	function imPreview(song) {
		var chords = [];
		song.parts.forEach(function (p) { p[1].join(" ").replace(/\[([^\]*][^\]]*)\]/g, function (_, c) { if (chords.indexOf(c) === -1) chords.push(c); }); });
		var chips = chords.map(function (c) { return chordChip(esc(c)); }).join("");
		var diagrams = chords.map(function (c) {
			var m = /^([A-G][#b]?)([^/]*)/.exec(c), pc = m && (pitch(m[1]) + 12) % 12, shape = m && shapesOf(pc, m[2])[0];
			return shape ? '<span class="ap-dcell"><b>' + esc(c) + '</b>' + APP.diagramSVG(shape, pc) + '</span>' : "";
		}).join("");
		// A preview has no cover, and its key is no chip to press, only its words (SongDetailsScreen.kt).
		imShow(imBar("back", song.title, song.artist, false, '<span class="ap-key">' + keyChip(keyName(song.key)) + '</span><span class="ap-ib">' + APP.icon("more") + '</span>') +
			'<div class="ap-main"><div class="ap-left"><div class="sv-body"><div class="sv-clip"><div class="sv-cols" id="im-cols">' +
			song.parts.map(function (p) { return '<div class="sv-sec">' + sectionHead(p[0], false) + p[1].map(function (l) { return lyricLine(l, true); }).join("") + '</div>'; }).join("") +
			'</div></div><span class="sv-page" id="im-page"></span></div>' +
			'<div class="im-card" id="im-card"><b>' + UI.import_preview_title + '</b><span class="im-btn" id="im-import">' + APP.icon("import") + UI.import_preview_import + '</span></div></div>' +
			// An import preview's dock has neither the tuner nor the tempo chip (DockLayout.kt): its instrument, and its chords.
			'<aside class="ap-panel"><div class="ap-inst"><span><b>' + UI.instrument_guitar + '</b><i></i><b class="s">' + UI.instrument_tuning_standard + '</b></span></div>' +
			'<div class="ap-diagrams">' + diagrams + '</div><div class="ap-chips"><span>' + chips + '</span></div></aside></div>');
		// A song that takes more than a page at the usual text size is set smaller, down to the app's smallest size
		// (UserPreferences.MIN_FONT_SCALE), until it fits: a low window then has more of it, and in two columns.
		var c = $("im-cols"), n = 1, sizes = [1, 0.9, 0.8];
		if (!sizes.some(function (ts) { return setWhole(c, ts); })) sizes.some(function (ts) {
			$("im").style.setProperty("--ts", ts);
			keepHeads(c);
			var g = parseFloat(getComputedStyle(c).columnGap) || 0;
			n = Math.max(1, Math.ceil((c.scrollWidth + g) / (c.clientWidth + g) - 0.01));
			return n === 1;
		});
		$("im-page").innerHTML = stepperHTML(n, 0);
	}
	function at(list, ms, fn) { list.push(setTimeout(fn, ms)); }
	function clearImport() {
		importTimers.forEach(clearTimeout); importTimers = [];
		Object.keys(cards).forEach(function (k) { cards[k].className = "src"; });
		toast.classList.remove("on");
		cursor.classList.remove("on");
		lib.classList.remove("menu-open", "im-open"); $("lib-fab").classList.remove("press"); $("nm-paste").classList.remove("press");
		srcWeb.className = "web instant"; void srcWeb.offsetWidth; srcWeb.classList.remove("instant");
		activeCard = null; cardState = "";
	}
	function placeCard() {
		placeSync();
		if (!activeCard) return;
		var c = col.getBoundingClientRect(), dv = screen.getBoundingClientRect(), narrow = narrowQuery.matches;
		var w = narrow ? Math.min(c.width * 0.5, dv.height * 0.6) : clamp(dv.width * 0.42, 220, 330);
		putVar(activeCard, "--w", w);
		// On a narrow window it stands within the screen, its label included, clear of the chapter's heading.
		if (narrow) putVar(activeCard, "--tall", dv.height - 36);
		var h = activeCard.offsetHeight, x, y;
		if (cardState === "fly") { x = dv.left - c.left + dv.width * 0.35 - w / 2; y = dv.top - c.top + dv.height * 0.12; }
		else if (cardState === "drag") { x = dv.left - c.left + dv.width * 0.55 - w / 2; y = dv.top - c.top + dv.height * 0.45 - h / 2; }
		else if (narrow) { x = 10; y = dv.bottom - c.top - h - 8; }
		else { x = Math.max(dv.left - c.left - w * 0.38, -16); y = dv.top - c.top + dv.height * 0.28; }
		putAt(activeCard, x, y); putAt(cursor, x + w * 0.62, y + h * 0.55);
	}
	function cardTo(state) { cardState = state; activeCard.classList.toggle("drag", state === "drag"); activeCard.classList.toggle("fly", state === "fly"); placeCard(); }
	function runSource(key) {
		clearImport();
		if (key === srcOrder[0]) libReset();
		setTabUI("import", key, true);
		var T = importTimers, card = cards[key], s = sources[key], host = "chords-and-tabs.example";
		activeCard = card; cardState = ""; placeCard();
		at(T, 50, function () { card.classList.add("on"); });
		// What is on the clipboard goes in through the + button's menu.
		var paste = function (t, then) {
			at(T, t, function () { $("lib-fab").classList.add("press"); card.classList.add("under"); });
			at(T, t + 250, function () { $("lib-fab").classList.remove("press"); lib.classList.add("menu-open"); });
			at(T, t + 1050, function () { $("nm-paste").classList.add("press"); });
			at(T, t + 1350, function () { $("nm-paste").classList.remove("press"); lib.classList.remove("menu-open"); then(); });
		};
		// The song is saved from the editor, or imported from its preview, and is in the library.
		var keep = function (t, button, preview) {
			at(T, t, function () { $(button).classList.add("press"); });
			at(T, t + 300, function () { $(button).classList.remove("press"); if (preview) $("im-card").classList.add("gone"); });
			at(T, t + (preview ? 600 : 300), function () { lib.classList.remove("im-open"); addRows([s.song]); });
		};
		// A file is dropped onto the window. The app draws nothing while it hovers.
		var drop = function (then) {
			at(T, 700, function () { cursor.classList.add("on"); });
			at(T, 1100, function () { cardTo("drag"); });
			at(T, 2100, function () { cursor.classList.remove("on"); cardTo("fly"); });
			at(T, 2350, then);
		};
		if (key === "web") {
			at(T, 500, function () { srcWeb.classList.add("pop1"); });
			at(T, 900, function () { srcWeb.classList.add("pop2"); });
			at(T, 1300, function () { srcWeb.classList.add("pop3"); });
			at(T, 2200, function () { srcWeb.classList.add("copied"); showToast(word("copied-url")); });
			at(T, 4600, function () { srcWeb.classList.remove("copied"); toast.classList.remove("on"); });
			paste(3000, function () { imProgress(UI.import_progress_reading_page, host, UI.import_progress_reading); srcWeb.classList.add("clean"); });
			at(T, 5300, function () { cardTo("fly"); });
			at(T, 5900, function () { imPreview(s.edit); });
			keep(8600, "im-import", true);
		} else if (key === "clip") {
			at(T, 900, function () { $("clip-text").innerHTML = "<mark>" + esc($("clip-text").textContent) + "</mark>"; });
			at(T, 1700, function () { showToast(word("copied-text")); });
			at(T, 4100, function () { toast.classList.remove("on"); });
			paste(2500, function () { cardTo("fly"); $("clip-text").textContent = $("clip-text").textContent; imPreview(s.edit); });
			keep(6500, "im-import", true);
		} else if (key === "doc") {
			drop(function () { imProgress(UI.import_loading_title, s.file, UI.import_progress_reading); });
			at(T, 3600, function () { imPreview(s.edit); });
			keep(5500, "im-import", true);
		} else if (key === "cho") {
			drop(function () { imPreview(s.edit); });
			keep(4400, "im-import", true);
		} else {
			var all = CAMPFIRE.setlist.songs, rows = all.map(function (r) { return CAMPFIRE.library.filter(function (x) { return x[0] === r[0]; })[0] || [r[0], r[1], r[2], r[3], r[4], [], r[5]]; });
			drop(function () { imProgress(UI.import_loading_title, s.file, UI.import_progress_reading); });
			at(T, 3300, function () { imProgress(UI.import_progress_title, s.file, UI.import_progress_importing, true); });
			all.forEach(function (r, i) { at(T, 3400 + i * 190, function () {
				$("im-barx").style.setProperty("--done", Math.round((i + 1) / all.length * 100) + "%");
				$("im-count").textContent = UI.import_progress_count.replace("%1$d", i + 1).replace("%2$d", all.length); $("im-file").textContent = r[1] + " - " + r[0];
			}); });
			at(T, 3400 + all.length * 190 + 400, function () {
				lib.classList.remove("im-open"); addRows(rows);
			});
		}
		// Where the scroll picks the source, its import plays again; elsewhere the next source follows.
		at(T, srcDur[key], function () { runSource(walking(byKey.import) ? key : srcOrder[(srcOrder.indexOf(key) + 1) % srcOrder.length]); });
	}
	// With motion reduced nothing plays: the source stands beside the library, and only a tab picks another.
	function importStart(key) {
		key = key || srcOrder[0]; importRunning = true;
		if (!reduced.matches) { runSource(key); return; }
		clearImport(); setTabUI("import", key, false);
		activeCard = cards[key]; placeCard(); activeCard.classList.add("on");
	}
	function importStop() { importRunning = false; clearImport(); setTabUI("import", srcOrder[0], false); }

	// ---------- Sharing a song as a link, with a real QR code ----------
	var shareTimers = [], shareStage = 0;
	function shareStep(n) { $("share-steps").querySelectorAll("li").forEach(function (li, i) { li.classList.toggle("on", i === n); li.classList.toggle("done", i < n); }); }
	// ---------- Moving a song in the setlist by its menu: up a place, and later back down ----------
	var slTimers = [], SL_AT = 2;
	function slCards() { return [].slice.call($("sl-cards").children); }
	// The song in the setlist's fourth place goes up to the third, and the next time down again.
	function slSwap(animate) {
		var list = $("sl-cards"), cs = slCards(), a = cs[SL_AT], b = cs[SL_AT + 1], k = list.getBoundingClientRect().width / list.offsetWidth || 1;
		var was = [a.getBoundingClientRect(), b.getBoundingClientRect()];
		list.insertBefore(b, a);
		slCards().forEach(function (c, i) { c.querySelector(".sl-no").textContent = i + 1; });
		if (!animate) return;
		[a, b].forEach(function (el, n) {
			var now = el.getBoundingClientRect();
			el.style.transition = "none"; el.style.transform = "translate(" + (was[n].left - now.left) / k + "px," + (was[n].top - now.top) / k + "px)";
			void el.offsetWidth;
			el.style.transition = ""; el.style.transform = "";
		});
	}
	function slStop() {
		slTimers.forEach(clearTimeout); slTimers = [];
		$("sl").classList.remove("menu-open");
		$("sl").querySelectorAll(".press").forEach(function (el) { el.classList.remove("press"); });
		if (slCards()[SL_AT].dataset.i !== String(SL_AT)) slSwap(false);
	}
	function slPlay() {
		slStop();
		if (reduced.matches) return;
		(function round() {
			slTimers = [];
			var down = slCards()[SL_AT].dataset.i !== String(SL_AT), card = slCards()[down ? SL_AT : SL_AT + 1], more = card.querySelector(".sl-card > .ic"), sl = $("sl"), menu = $("sl-menu");
			var choice = $(down ? "sl-down" : "sl-up");
			at(slTimers, 1600, function () { more.classList.add("press"); });
			at(slTimers, 1850, function () {
				more.classList.remove("press");
				// The menu drops from the button, its end edge on the button's, as far in as the screen's end.
				var s = sl.getBoundingClientRect(), m = more.getBoundingClientRect(), k = s.width / sl.offsetWidth || 1;
				// Where there is no room under it, it opens upwards, as the app's menus do.
				var below = (m.bottom - s.top) / k, room = sl.offsetHeight - below;
				menu.style.top = (room >= menu.offsetHeight + 8 ? below : Math.max(8, (m.top - s.top) / k - menu.offsetHeight)) + "px";
				menu.style.transformOrigin = (room >= menu.offsetHeight + 8 ? "top " : "bottom ") + (rtl ? "left" : "right");
				menu.style.insetInlineEnd = Math.max(0, rtl ? m.left - s.left : s.right - m.right) / k + "px";
				sl.classList.add("menu-open");
			});
			at(slTimers, 2900, function () { choice.classList.add("press"); });
			at(slTimers, 3200, function () { choice.classList.remove("press"); sl.classList.remove("menu-open"); slSwap(true); });
			at(slTimers, 5600, round);
		})();
	}
	function shareReset() {
		slStop();
		shareTimers.forEach(clearTimeout); shareTimers = []; shareStage = 0;
		$("sv-more").classList.remove("press"); $("xm-share").classList.remove("press"); $("xs-fab").classList.remove("press");
		sv.classList.remove("menu-open", "share-open"); $("xs").dataset.state = "idle"; $("xs-list").scrollTop = 0;
		shareStep(-1);
	}
	// The link is made and its code shown; a short screen scrolls down to it, as a visitor would.
	function shareDone() {
		$("xs").dataset.state = "shared"; shareStage = 2; shareStep(2);
		var list = $("xs-list"), qr = $("qr-small"), on = list.querySelector(".xs-on");
		requestAnimationFrame(function () {
			// No further than it takes to see the code with its link and date, and never past the code's top.
			var l = list.getBoundingClientRect(), k = list.clientHeight / l.height, top = (qr.getBoundingClientRect().top - l.top) * k + list.scrollTop, end = (on.getBoundingClientRect().bottom - l.top) * k + list.scrollTop;
			list.scrollTo({ top: Math.max(0, Math.min(top - 8, end + (narrowQuery.matches ? 84 : 16) - list.clientHeight)), behavior: reduced.matches ? "auto" : "smooth" });
			refreshLoupe(); followLoupe(900);
		});
	}
	function sharePlay() {
		shareReset();
		if (reduced.matches) { sv.classList.add("share-open"); shareDone(); return; }
		at(shareTimers, 700, function () { $("sv-more").classList.add("press"); shareStep(0); });
		at(shareTimers, 950, function () { $("sv-more").classList.remove("press"); sv.classList.add("menu-open"); });
		at(shareTimers, 2000, function () { $("xm-share").classList.add("press"); });
		at(shareTimers, 2350, function () { $("xm-share").classList.remove("press"); sv.classList.remove("menu-open"); sv.classList.add("share-open"); shareStep(1); shareStage = 1; });
		at(shareTimers, 3700, function () { $("xs-fab").classList.add("press"); });
		at(shareTimers, 3950, function () { $("xs-fab").classList.remove("press"); $("xs").dataset.state = "making"; });
		at(shareTimers, 5100, shareDone);
	}

	// ---------- Tabs ----------
	function setTabUI(chKey, tab, running) {
		var ch = byKey[chKey]; ch.dataset.tab = tab;
		var bar = ch.querySelector(".tabs");
		bar.querySelectorAll("button").forEach(function (b) {
			var on = b.dataset.tab === tab; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1;
			if (on && bar.classList.contains("auto")) { b.style.setProperty("--dur", srcDur[tab] + "ms"); b.style.animation = "none"; b.offsetWidth; b.style.animation = ""; b.classList.toggle("paused", !running); }
		});
		ch.querySelectorAll(".panel").forEach(function (p) { p.hidden = p.dataset.panel !== tab; });
		if (chKey === "editor") renderEdLine();
	}
	function selectTab(chKey, tab) {
		setTabUI(chKey, tab, chKey === "import" && importRunning);
		if (chKey === "import" && importRunning) importStart(tab);
		if (chKey === "share") { shareReset(); if (tab === "link") sharePlay(); if (tab === "setlist") slPlay(); }
		render();
	}
	// Where a chapter shows all of its parts at once, a click anywhere on one puts it on the device.
	byKey.share.addEventListener("click", function (e) {
		var panel = e.target.closest(".panel");
		if (panel && !narrowQuery.matches && byKey.share.dataset.tab !== panel.dataset.panel) walkTo(byKey.share, panel.dataset.panel);
	});
	d.querySelectorAll(".tabs").forEach(function (bar) {
		bar.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) walkTo(byKey[bar.dataset.tabs], b.dataset.tab); });
		// For the keyboard and screen readers: the chapter's heading names the row, each tab names its panel, and only the
		// tab on show is a stop of the Tab key. The arrows, Home, and End pick the others.
		var key = bar.dataset.tabs, title = byKey[key].querySelector("h2"), buttons = [].slice.call(bar.querySelectorAll("button"));
		title.id = "chapter-" + key; bar.setAttribute("aria-labelledby", title.id);
		buttons.forEach(function (b) {
			var panel = byKey[key].querySelector('.panel[data-panel="' + b.dataset.tab + '"]');
			b.id = title.id + "-" + b.dataset.tab; b.tabIndex = b.getAttribute("aria-selected") === "true" ? 0 : -1;
			if (!panel) return;
			panel.id = b.id + "-panel"; panel.setAttribute("role", "tabpanel");
			panel.setAttribute("aria-labelledby", b.id); b.setAttribute("aria-controls", panel.id);
		});
		bar.addEventListener("keydown", function (e) {
			if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
			var at = buttons.indexOf(e.target.closest("button")), step = getComputedStyle(bar).direction === "rtl" ? -1 : 1, last = buttons.length - 1;
			var to = e.key === "ArrowRight" ? at + step : e.key === "ArrowLeft" ? at - step : e.key === "Home" ? 0 : e.key === "End" ? last : null;
			if (at < 0 || to === null) return;
			e.preventDefault();
			var next = buttons[to < 0 ? last : to > last ? 0 : to];
			next.focus({ preventScroll: true }); next.click();
		});
	});

	// ---------- A wide window walks through a chapter's tabs as the page is scrolled ----------
	// A chapter with tabs is longer by a stretch of scrolling for each tab after its first. Its text stays where it is
	// meanwhile, the tab on show follows the scroll, and a line under it fills as the next one comes closer (and stays full on the last), so a visitor
	// who only scrolls still sees every tab. A click on a tab scrolls to that tab's stretch. Narrow windows keep plain tabs.
	var walked = chapters.filter(function (ch) { return ch.querySelector(".tabs"); }), walkHold = 0;
	function walking(ch) { return !narrowQuery.matches && ch.classList.contains("walked"); }
	function tabNames(ch) { return [].map.call(ch.querySelectorAll(".tabs button"), function (b) { return b.dataset.tab; }); }
	function stretch() { return view().tall * 0.5; }
	function stickTop(ch) { return parseFloat(ch.querySelector(".stick").style.top) || 0; }
	// The text stays in place only where all of it fits the window, under whichever tab is on show. It is measured under
	// each tab, its card in the loupe included, and keeps the height of the tallest, so the text never moves as tabs change.
	// Where the tallest is taller than the window, the text stops higher, its heading out of sight above, so that its foot
	// is in sight; where even the tabs would leave the top of the window, the chapter keeps plain tabs and scrolls as
	// any other text does.
	function fitWalks() {
		// The page is shorter while its chapters are measured, and Safari moves one that is scrolled to its end up with it.
		var at = scrollY;
		walked.forEach(function (ch) {
			var stick = ch.querySelector(".stick"), loupe = loupes[ch.dataset.key], tab = ch.dataset.tab, tall = 0;
			ch.classList.remove("walked"); stick.style.minHeight = ""; stick.style.top = "";
			if (narrowQuery.matches) return;
			var kept = { html: loupe.innerHTML, cls: loupe.className, hidden: loupe.hidden, k: loupe.dataset.k };
			var panels = [].slice.call(ch.querySelectorAll(".panel")), shown = panels.map(function (p) { return p.hidden; });
			stick.classList.add("measured");
			tabNames(ch).forEach(function (name) {
				ch.dataset.tab = name;
				panels.forEach(function (p) { p.hidden = p.dataset.panel !== name; });
				var spec = loupeSpec(ch);
				loupe.hidden = !spec; if (spec) { loupe.innerHTML = spec.html; loupe.classList.toggle("wide", !!spec.wide); }
				tall = Math.max(tall, stick.offsetHeight);
			});
			var lead = ch.querySelector(".tabs").offsetHeight ? ch.querySelector(".tabs") : panels[0], leadTop = lead.offsetTop - stick.offsetTop;
			stick.classList.remove("measured");
			ch.dataset.tab = tab;
			panels.forEach(function (p, i) { p.hidden = shown[i]; });
			loupe.innerHTML = kept.html; loupe.className = kept.cls; loupe.hidden = kept.hidden; loupe.dataset.k = kept.k;
			var header = 73, seen = view().low, top = Math.min(header + seen * 0.06, seen - tall - 24);
			if (top + leadTop < header + 8) return;
			ch.classList.add("walked");
			stick.style.minHeight = Math.ceil(tall) + "px"; stick.style.top = Math.floor(top) + "px";
		});
		if (scrollY !== at) scrollTo({ top: at, behavior: "instant" });
	}
	// Where the scroll stands in a chapter, in tabs: 0 at its first tab, 1.5 halfway from its second to its third.
	function walkAt(ch) { return clamp((stickTop(ch) - ch.getBoundingClientRect().top) / stretch() + 0.25, 0, tabNames(ch).length - 0.001); }
	// A tab can bring another device, which takes 600 ms to change its shape. So a scroll that would be past the tab sooner
	// than that shows it only where it slows down or stops, and the tabs on its way are left out.
	var walkTimer = 0, walkY = 0, walkTime = 0;
	function walk(settled) {
		var y = scrollY, now = performance.now(), fast = Math.abs(y - walkY) / clamp(now - walkTime, 1, 50) > stretch() / 600;
		walkY = y; walkTime = now;
		clearTimeout(walkTimer); walkTimer = 0;
		// A chapter about to give way to another (pick) keeps its tab, and the next one opens on the tab the scroll is at.
		if (!current || !walking(current) || walkHold || pickTimer) return;
		var at = walkAt(current), names = tabNames(current), i = Math.floor(at), on = names.indexOf(current.dataset.tab);
		if (i !== on && fast && !settled) {
			current.style.setProperty("--walk", i > on ? 1 : 0);
			walkTimer = setTimeout(function () { walk(true); }, 120);
			return;
		}
		current.style.setProperty("--walk", i < names.length - 1 ? (at - i).toFixed(3) : 1);
		if (i !== on) selectTab(current.dataset.key, names[i]);
	}
	function walkTo(ch, tab) {
		var i = tabNames(ch).indexOf(tab);
		if (!walking(ch) || i < 0) { selectTab(ch.dataset.key, tab); return; }
		var y = scrollY + ch.getBoundingClientRect().top - stickTop(ch) + (i - 0.25 + 0.05) * stretch();
		ch.style.setProperty("--walk", 0.05);
		if (ch === current) selectTab(ch.dataset.key, tab); else setTabUI(ch.dataset.key, tab, false);
		// The tabs on the way are not shown while the page scrolls there.
		holdWalk(1000);
		scrollTo({ top: Math.max(0, y), behavior: reduced.matches ? "auto" : "smooth" });
	}
	// The scroll is over once nothing has moved for a while, and for a few frames too: a busy browser can take longer than
	// that over a single one, still on its way.
	var holdFrames = 0;
	function holdWalk(ms) {
		var held = walkHold;
		walkHold = performance.now() + ms; holdFrames = 5;
		if (!held) requestAnimationFrame(function wait() {
			if (--holdFrames > 0 || performance.now() < walkHold) { requestAnimationFrame(wait); return; }
			walkHold = 0; walk(true);
		});
	}
	addEventListener("scroll", function () { if (walkHold) holdWalk(150); }, { passive: true });
	walked.forEach(function (ch) {
		var stick = d.createElement("div"); stick.className = "stick";
		while (ch.firstChild) stick.appendChild(ch.firstChild);
		ch.appendChild(stick);
		ch.style.setProperty("--n", tabNames(ch).length);
	});

	// ---------- The colors: Campfire's own at the top and the bottom, an accent of its own for each chapter ----------
	// The app's own palettes (tour-data.js), each role as the app's Material scheme names it, the chords in its second accent.
	function accents(name, scheme) {
		var pal = CAMPFIRE.schemes[name], c = pal[scheme];
		return "--primary:" + c.primary + ";--on-primary:" + c.onPrimary + ";--primary-container:" + c.primaryContainer + ";--on-primary-container:" + c.onPrimaryContainer +
			";--secondary-container:" + c.secondaryContainer + ";--on-secondary-container:" + c.onSecondaryContainer + ";--chord:" + pal.chord[scheme === "dark" ? 1 : 0] + ";";
	}
	function vars(name, scheme) {
		var c = CAMPFIRE.schemes[name][scheme];
		return accents(name, scheme) + "--background:" + c.surface + ";--container-low:" + c.surfaceContainerLow + ";--container:" + c.surfaceContainer + ";--container-high:" + c.surfaceContainerHigh +
			";--container-highest:" + c.surfaceContainerHighest + ";--outline:" + c.outline + ";--on-background:" + c.onSurface + ";--muted:" + c.onSurfaceVariant + ";--outline-variant:" + c.outlineVariant + ";";
	}
	var accentNow;
	function applyAccent(name) {
		if (name === accentNow) return;
		accentNow = name;
		var n = name || "Campfire";
		// The app in the devices is always in its whole palette. The page around it takes a chapter's whole one in the light
		// scheme, whose papers are barely tinted, and in the dark one its accent alone, on the page's own dark violet.
		function css(scheme, page) { return "@media (prefers-color-scheme:" + scheme + "){" + (name ? ":root{" + page(n, scheme) + "}" : "") + ".device,.sync-phone{" + vars(n, scheme) + "}}"; }
		$("theme-style").textContent = css("light", vars) + css("dark", accents);
	}

	// ---------- Sizing the device to its shape ----------
	// dp: how wide the app is on it, as --logical in tour.css.
	var shapes = { phone: { a: 450 / 978, dp: 440, pad: 12, r: 52, sr: 40, max: [340, 740] }, tablet: { a: 4 / 3, dp: 1376, pad: 18, r: 30, sr: 12, max: [960, 720] }, laptop: { a: 1200 / 753, dp: 1470, pad: 12, r: 18, sr: 6, max: [1040, 653] } };
	var phoneWidth = 440;
	// A segmented control is as wide as its buttons. One that breaks into rows would otherwise keep the full width, so
	// it is narrowed to its longest row.
	function fitTabs() {
		d.querySelectorAll(".tabs").forEach(function (bar) {
			bar.style.width = "";
			var box = bar.getBoundingClientRect(), far = 0, rtl = getComputedStyle(bar).direction === "rtl";
			if (!box.width) return;
			[].forEach.call(bar.children, function (b) { var r = b.getBoundingClientRect(); far = Math.max(far, rtl ? box.right - r.left : r.right - box.left); });
			if (far + 4 < box.width - 1) bar.style.width = Math.ceil(far + 4) + "px";
		});
	}
	// The header's height, while it stays at the top of the window: a short window scrolls it away with the page.
	var header = d.querySelector(".site-header");
	function headerH() { return header && getComputedStyle(header).position !== "static" ? header.offsetHeight : 0; }
	// The window's height with the browser's own bar in sight (low) and out of it (tall), as CSS has them in svh and vh.
	// What is sized by these stays put while the bar of a touch screen's browser comes and goes as the page scrolls.
	var rulers = ["100svh", "100vh"].map(function (height) {
		var el = d.createElement("div"); el.setAttribute("aria-hidden", "true");
		el.style.cssText = "position:fixed;top:0;left:0;width:0;visibility:hidden;pointer-events:none;height:" + height;
		return d.body.appendChild(el);
	}), seen = null;
	function view() { return seen || (seen = { low: rulers[0].offsetHeight || innerHeight, tall: rulers[1].offsetHeight || innerHeight }); }
	// The visitor's own screen (ownQuery): their window, a CSS pixel standing for one of the app's dp, as the app lays
	// itself out in it, scaled down whole to the room there is, as a screenshot of it would be. Upright on a phone that is
	// the app's phone layout, held sideways, unfolded, or on a tablet its wider ones. It is measured again only when the
	// width changes, so the address bar of a phone's browser, coming and going as the page scrolls, never moves the page.
	var own = { w: 0, h: 0, at: 0 }, dockH = 0;
	function ownWindow() {
		// Safari changes the window's width first and only then what narrowQuery says of it, so both are gone by.
		var width = winWidth(), narrow = narrowQuery.matches;
		if (own.at !== width || own.narrow !== narrow) {
			own = { w: width, h: innerHeight, at: width, narrow: narrow }; dockH = 0;
			// On a touch screen the app has the whole screen, not the browser's share of it: the screen's size, turned as
			// the window is, where the browser has all of its width (and not half of it, beside another app).
			var sw = window.screen.width, sh = window.screen.height;
			if (coarse.matches && sw && sh) {
				var a = Math.min(sw, sh), b = Math.max(sw, sh), land = width > innerHeight;
				if (Math.abs((land ? b : a) - width) <= 2) { own.w = land ? b : a; own.h = land ? a : b; }
			}
			// Where the screen stands in a column above its text, an upright one is shown held sideways: as wide as the
			// column, it leaves the room under it to the words about it, and the app has a layout of its own for it.
			if (narrow && own.h > own.w) own = { w: own.h, h: own.w, at: own.at, narrow: narrow };
		}
		return own;
	}
	function ownMode() { return ownQuery.matches; }
	// The app's navigation goes by the window's width alone: a bar under 600 dp, however the screen is held, a rail from there.
	function narrowShape() { return ownWindow().w >= 600 ? "tablet" : "phone"; }
	// The room the screen is fitted into: the text column's width, and half the window's height, less the header while
	// that stays at the top; no taller than the visitor's screen is there, so that no room is left empty above its text.
	function dockHeight() {
		if (dockH && own.at === winWidth() && own.narrow === narrowQuery.matches) return dockH;
		ownWindow();
		var room = Math.max(200, innerHeight - headerH() - 24);
		// Half the window's height at the most, so that the chapter's heading, the screen, its tabs, and the start of its
		// text are seen together, the app scaled down whole to it.
		dockH = Math.round(Math.min(room, Math.max(180, innerHeight * 0.5), dockWidth() * own.h / own.w));
		return dockH;
	}
	// A screen's size in the room: the visitor's window ([own]), or a device of the chapter about columns, each drawn
	// whole at its own proportions.
	function narrowSize(name, isOwn) {
		var a = isOwn ? ownWindow().w / own.h : shapes[name].a, w = dockWidth(), h = dockHeight();
		if (w / h > a) w = h * a; else h = w / a;
		return [w, h];
	}
	// The app's width in dp, and how its song screen's dock is laid out there (DockLayout.kt): a side panel in a window
	// 840 dp wide, else rows under the song, one row of chord chips in a window under 480 dp tall, as in an import
	// preview, which has one row in every window but a wide one.
	function logicalOf(screenEl, isOwn) {
		screenEl.style.setProperty("--logical", isOwn ? ownWindow().w : "");
		var shape = screenEl.parentNode.dataset.shape, w = isOwn ? own.w : shapes[shape].dp, h = isOwn ? own.h : w / shapes[shape].a;
		screenEl.dataset.dock = w >= 840 ? "panel" : h < 480 ? "one" : "rows";
		// The navigation (NavigationChromeKind.kt): a bar under 600 dp, a rail of icons over their names on any wider
		// window, the wide rail where three columns of songs still fit beside it. The bar, and a rail too short for all
		// eight items (under 488 dp), keep the tools behind one Tools item. The Songs screen's columns
		// (columnCountForWidth, 360 dp at the least, beside the rail and the fast scroller), which the setlists' grid shares.
		screenEl.dataset.nav = w < 600 ? "bar" : w < 1332 ? "rail" : "xrail";
		screenEl.dataset.short = h < 488 ? "1" : "";
		// A window under 480 dp tall (SHORT_WINDOW_HEIGHT) has compact sheets and two lines of a setlist's description.
		screenEl.dataset.low = h < 480 ? "1" : "";
		// The share screen (ExportScreenDecisions.kt) by the room under its 64 dp bar: its options in a column 330 dp wide
		// beside the preview from 760 by 480 dp, 260 dp wide from 520 dp, and over the preview in anything narrower.
		screenEl.dataset.share = w >= 760 && h - 64 >= 480 ? "wide" : w >= 520 ? "mid" : "";
		// The song's bar (SongDetailsAppBarLayout.kt): under 444 dp the fullscreen button goes into the menu, under 408 dp the
		// star too, and under 372 dp the cover goes.
		screenEl.dataset.draw = w < 456 ? "one" : w < 632 ? "tools" : "";
		screenEl.dataset.bar = w < 372 ? "tiny" : w < 408 ? "small" : w < 444 ? "mid" : "";
		var rail = w < 600 ? 0 : w < 1332 ? 96 + 8 : 220 + 8, room = w - rail - 24, fitting = Math.max(1, Math.floor(room / 360));
		screenEl.style.setProperty("--cols", Math.max(Math.min(fitting, 4), Math.min(Math.ceil(room / 540), fitting)));
	}
	// The frame on its way from one size to the next, and the screen in it, which has its new size at once and is scaled to
	// fill the frame meanwhile. Both are animations of one length and pace, so the two stay together.
	var resizing = [];
	function frameBox() {
		var f = getComputedStyle(device), s = getComputedStyle(screen);
		return { frame: { width: f.width, height: f.height, padding: f.padding }, w: parseFloat(s.width), h: parseFloat(s.height) };
	}
	// Each change of shape is a turn, so that what one has put off is dropped once another has begun.
	var turn = 0, fromRight = getComputedStyle(d.documentElement).direction === "rtl";
	// How a screen laid out at [w] by [h] is drawn in a frame of another size: filling it, unless that would enlarge it by
	// more than a third, as a phone's in a tablet's frame. Then it is seen whole, never enlarged, in the middle.
	function drawn(box, w, h) {
		var k = Math.max(box.w / w, box.h / h);
		if (k > 1.35) k = Math.min(1, box.w / w, box.h / h);
		var side = Math.max(0, box.w - k * w) / 2;
		return { scale: k, translate: (fromRight ? -side : side) + "px 0px" };
	}
	function drawnNow(layer) { var c = getComputedStyle(layer); return { scale: parseFloat(c.scale) || 1, translate: (parseFloat(c.translate) || 0) + "px 0px" }; }
	function settle() {
		turn++;
		resizing.forEach(function (a) { a.cancel(); }); resizing = []; screen.classList.remove("resizing");
		if (ghost) { ghost.remove(); ghost = null; }
		if (waiting) { waiting.style.contentVisibility = waiting.style.opacity = ""; waiting = null; }
	}
	// The device as it was before it changed its shape, a copy that keeps its layout, goes to the new size with the device
	// and fades away over it, so that the screen is never empty while the next one is laid out.
	var ghost = null, ghostAs = null, waiting = null;
	function ghostOf() {
		// Changed again before the last change was mostly seen: what is seen is still the ghost of that one.
		if (ghost && (waiting || +getComputedStyle(ghost).opacity > 0.5)) { ghostAs.from = drawnNow(ghostAs.layer); ghostAs.at = getComputedStyle(ghost).transform; return ghostAs; }
		if (!device.animate || narrowQuery.matches || reduced.matches || morphT < 0.98 || !heroShot.classList.contains("gone") || heroShot.getAnimations().length) return null;
		var copy = still(null), layer = copy.querySelector(".layer"), on = screen.querySelector(".layer.on"), moving = screen.classList.contains("resizing");
		if (!layer) return null;
		var s = getComputedStyle(screen), body = on.querySelector(".ae-body");
		copy.classList.add("ghost"); layer.style.contentVisibility = layer.style.opacity = "";
		// Laying out the tools' sheets that are not open is most of the work on a song's copy, and none of it is seen.
		layer.querySelectorAll(".sheet").forEach(function (el) { if (!sheet || !el.classList.contains(sheet)) el.remove(); });
		return { el: copy, layer: layer, top: body ? body.scrollTop : 0, laptop: device.dataset.shape === "laptop", from: moving ? drawnNow(on) : null, at: "none",
			w: parseFloat(moving ? screen.style.getPropertyValue("--fw") : s.width), h: parseFloat(moving ? screen.style.getPropertyValue("--fh") : s.height) };
	}
	function haunt(g, was, now, how) {
		var face = g.el.querySelector(".screen"), drop = (g.laptop ? 7 : 0) - (device.dataset.shape === "laptop" ? 7 : 0);
		face.style.setProperty("--fw", g.w + "px"); face.style.setProperty("--fh", g.h + "px"); face.classList.add("resizing");
		slot.appendChild(g.el); ghost = g.el; ghostAs = g;
		if (g.top) g.el.querySelector(".ae-body").scrollTop = g.top;
		resizing.push(g.el.animate([was.frame, now.frame], how), g.el.animate([{ transform: g.at }, { transform: "translateY(" + drop + "px)" }], how),
			g.layer.animate([g.from || drawn(was, g.w, g.h), drawn(now, g.w, g.h)], how));
	}
	function resizeFrom(was) {
		settle();
		var now = frameBox();
		if (!device.animate || !was.w || !now.w || (Math.abs(was.w - now.w) < 1 && Math.abs(was.h - now.h) < 1)) return;
		screen.style.setProperty("--fw", now.w + "px"); screen.style.setProperty("--fh", now.h + "px"); screen.classList.add("resizing");
		// Filled backwards: an animation can start a frame after it is made, and that frame would show the size it ends at.
		var how = { duration: 600, easing: "cubic-bezier(.4,0,.2,1)", fill: "backwards" }, first = drawn(was, now.w, now.h), frame = device.animate([was.frame, now.frame], how);
		resizing = [frame];
		screen.querySelectorAll(".layer:not(.hero-shot)").forEach(function (l) { resizing.push(l.animate([first, { scale: 1, translate: "0px 0px" }], how)); });
		if (was.ghost) haunt(was.ghost, was, now, how);
		frame.onfinish = function () { settle(); placeLoupe(); placeSync(); };
	}
	// Sizes the device. Given the frame it had ([was]), it goes there from that one.
	function fit(was) {
		// On a narrow window every screen is drawn bare: a screen with a hairline round it, no bezel, no status bar. Beside
		// the text it is the hero's tablet that came down the page, so it keeps a device's frame, the visitor's own screen too.
		var name = device.dataset.shape, shape = shapes[name], narrow = narrowQuery.matches, isOwn = device.dataset.own === "1", bare = narrow;
		var W, H, pad = bare ? 0 : shape.pad, a = isOwn ? ownWindow().w / own.h : shape.a;
		device.dataset.bare = bare ? "1" : "";
		logicalOf(screen, isOwn);
		if (narrow) { var sz = narrowSize(name, isOwn); W = sz[0]; H = sz[1]; tour.style.setProperty("--dock", dockHeight() + "px"); }
		else { W = col.clientWidth - 16; if (name === "laptop" && !isOwn) W = W / 1.1; H = view().low - 73 - 104; if (device.dataset.tv && !isOwn) H *= 0.78; }
		var beside = !!device.dataset.tv && !narrow && !isOwn && name === "phone", behind = !!device.dataset.tv && !beside;
		var w = W - 2 * pad, h = H - 2 * pad;
		if (!narrow) { if (w / h > a) w = h * a; else h = w / a; }
		if (!narrow && w > shape.max[0]) { w = shape.max[0]; h = w / a; }
		if (!narrow && h > shape.max[1]) { h = shape.max[1]; w = h * a; }
		var bottom = name === "laptop" && !bare ? pad * 1.6 : pad;
		device.style.setProperty("--pad", pad + "px");
		device.style.setProperty("--r", bare ? "14px" : name === "laptop" ? shape.r + "px " + shape.r + "px 0 0" : shape.r + "px");
		device.style.setProperty("--sr", (bare ? 13 : shape.sr) + "px");
		// A television stands beside a phone, a smaller one than elsewhere, in the room the two have together.
		// Any other screen gives it half of its own room: the screen in the lower corner where the page begins, the
		// television in the other, in front.
		var W0 = w + 2 * pad, H0 = h + 2 * pad, tvWidth = beside ? Math.min(col.clientWidth - 16 - W0 - 20, 560) : Math.min(0.64 * W0, H0 * 0.8 * 16 / 9);
		if (behind) { w *= 0.54; h *= 0.54; }
		var apart = [(W0 - w - 2 * pad) / 2, (H0 - h - 2 * pad) / 2];
		device.dataset.beside = beside ? "1" : "";
		device.style.setProperty("--tv", tvWidth.toFixed(1) + "px"); device.style.setProperty("--dx", apart[0].toFixed(1) + "px"); device.style.setProperty("--dy", apart[1].toFixed(1) + "px");
		device.style.width = Math.round(w + 2 * pad) + "px";
		device.style.height = Math.round(h + pad + bottom) + "px";
		if (was && !narrow && !reduced.matches && !device.classList.contains("landing") && !d.documentElement.classList.contains("booting")) resizeFrom(was); else settle();
		// A chapter's place for the screen keeps its height whatever it holds, so the tabs under it never move.
		if (narrow && current) docks[current.dataset.key].style.height = dockHeight() + "px";
	}

	// ---------- Narrow windows: the screen sits in the chapter being read ----------
	// Each chapter has a place for the screen under its tabs. The live one, with everything that is placed over it, is
	// moved into the chapter being read, and every other chapter shows a still copy: of how the screen was left there,
	// or, before it has been there, of the screen the chapter opens on.
	var docks = {};
	chapters.forEach(function (ch) {
		var dock = d.createElement("div"); dock.className = "dock";
		var heading = ch.querySelector("h2"); heading.parentNode.insertBefore(dock, heading.nextSibling);
		docks[ch.dataset.key] = dock;
	});
	function dockWidth() { var any = docks[chapters[0].dataset.key]; return dockW && !windowSettles ? dockW : (dockW = any.clientWidth || tour.clientWidth - 34); }
	function still(ch) {
		var sc = ch ? screenFor(ch) : null, copy = device.cloneNode(false), face = screen.cloneNode(false);
		face.classList.remove("resizing"); copy.removeAttribute("id"); copy.setAttribute("aria-hidden", "true");
		// Only the layer the copy shows is copied, and of the library only the rows it has room for: a browser may fetch
		// the covers of every row that is copied, even of one taken out again at once.
		[].forEach.call(device.children, function (el) { copy.appendChild(el === screen ? face : el.cloneNode(true)); });
		[].forEach.call(screen.children, function (el) {
			if (el === heroShot || (el.classList.contains("layer") && !(sc ? el.dataset.screen === sc[0] : el.classList.contains("on")))) return;
			var list = el.querySelector(".ls-list");
			if (!list) { face.appendChild(el.cloneNode(true)); return; }
			var rows = d.createDocumentFragment();
			while (list.children.length > 24) rows.appendChild(list.children[24]);
			face.appendChild(el.cloneNode(true));
			list.appendChild(rows);
		});
		if (sc) {
			copy.dataset.shape = sc[1];
			copy.querySelectorAll(".layer").forEach(function (l) { l.classList.add("on"); });
			copy.querySelectorAll(".sheet.on, .scrim.on, .menu-open, .share-open, .im-open").forEach(function (el) { el.classList.remove("on", "menu-open", "share-open", "im-open"); });
			var sz = narrowSize(sc[1], sc[2]), w = sz[0], h = sz[1];
			copy.dataset.own = sc[2] ? "1" : ""; copy.dataset.bare = "1"; copy.dataset.tv = "";
			copy.querySelectorAll(".sv").forEach(function (el) { el.classList.remove("drawing", "performing"); });
			logicalOf(copy.querySelector(".screen"), sc[2]);
			// The song's columns and its staff, for the room this screen has: less the dock where it is at the side, the
			// page's margins, and its page buttons.
			if (sc[0] === "song") {
				var dp = sc[2] ? own.w : shapes[sc[1]].dp, ts = ch.dataset.key === "read" ? textSizes[sizeIndex] : 1;
				copy.querySelector(".sv").style.setProperty("--ts", ts);
				drawStaff(copy.querySelector(".sv-staff"), frameIn(copy.querySelector(".sv-clip"), dp - (dp >= 840 ? 200 : 88), ts));
			}
			copy.style.width = Math.round(w) + "px"; copy.style.height = Math.round(h) + "px"; copy.style.transform = "";
		}
		copy.querySelectorAll("[id]").forEach(function (el) { el.removeAttribute("id"); });
		return copy;
	}
	// The copies within two windows of the one that is seen are kept ready, and the others are left out of the page's work.
	if (window.IntersectionObserver) {
		var coming = new IntersectionObserver(function (seen) { seen.forEach(function (e) { e.target.classList.toggle("near", e.isIntersecting); }); }, { rootMargin: "200% 0px" });
		chapters.forEach(function (ch) { coming.observe(docks[ch.dataset.key]); });
	}
	function fillDocks() {
		chapters.forEach(function (ch) {
			var dock = docks[ch.dataset.key];
			if (col.parentNode === dock) return;
			var old = dock.querySelector(":scope > .device"); if (old) old.remove();
			if (narrowQuery.matches) { var copy = still(ch); dock.style.height = dockHeight() + "px"; dock.appendChild(copy); }
		});
	}
	function seat() {
		var to = narrowQuery.matches && current ? docks[current.dataset.key] : tour, from = col.parentNode;
		if (from === to) return;
		if (from !== tour && narrowQuery.matches) from.appendChild(still(null));
		var old = to.querySelector(":scope > .device"); if (old) old.remove();
		if (to === tour) tour.insertBefore(col, tour.firstChild); else to.appendChild(col);
	}

	// ---------- The hero's laptop is the tour's device: it leaves the hero, and the tablet and phone stay behind ----------
	var morphT = 1, morphEnd = null;
	var stage = d.getElementById("stage"), awayWas = -1;
	function away(t) {
		t = Math.round(t * 1000) / 1000;
		if (t !== awayWas) { awayWas = t; stage.style.setProperty("--away", t); }
	}
	function morph() {
		if (narrowQuery.matches) { morphT = 1; if (device.style.transform) device.style.transform = ""; away(0); return; }
		if (morphEnd === null) morphEnd = tour.getBoundingClientRect().top + scrollY - 73;
		var t = clamp(scrollY / Math.max(1, morphEnd), 0, 1);
		if (t === 1 && morphT === 1 && !device.style.transform) return;
		morphT = t;
		// Near the hero the device is the hero's tablet: it takes that shape and its screenshot at once, however fast the
		// page was scrolled back up.
		device.classList.toggle("landing", morphT < 0.6);
		if (morphT < 0.6 && resizing.length) settle();
		// The hero's phone stands in front of the tablet, so it steps aside as the tablet leaves, and keeps going
		// for as long as the hero is in sight. The laptop behind them drifts up meanwhile, and the phone with it.
		away(morphT / 0.65);
		var e = morphT < 0.5 ? 2 * morphT * morphT : 1 - Math.pow(-2 * morphT + 2, 2) / 2;
		var lid = heroFrame.getBoundingClientRect(), box = slot.getBoundingClientRect();
		var W = parseFloat(device.style.width), H = parseFloat(device.style.height);
		var left = box.left + box.width / 2 - W / 2, top = box.top + box.height / 2 - H / 2 - Math.max(0, view().tall - innerHeight) / 2, s = lid.width / W, k = 1 - e;
		// The device grows faster than the column it is headed for comes up the window, so its bottom is held at the line
		// it ends on, or at the bottom of the hero's tablet while that is still lower, and never leaves the window on its way.
		var scale = s + (1 - s) * e, dy = (lid.top - top) * k, rest = Math.max(0, morphEnd - scrollY);
		var over = top + dy + H * scale - Math.max(top - rest + H, lid.top + H * s);
		if (over > 0) dy -= over;
		device.style.transform = k > 0.001 || over > 0 ? "translate(" + (lid.left - left) * k + "px," + dy + "px) scale(" + scale + ")" : "";
	}

	// ---------- Which chapter is being read ----------
	var current = null;
	function line() { return innerHeight * (narrowQuery.matches ? 0.8 : 0.62); }
	// Where the page stands: the chapter being read, whether the tour has begun, and whether it is still going on.
	function standing() {
		var y = line(), active = chapters[0];
		chapters.forEach(function (c) { if (c.querySelector("h2").getBoundingClientRect().top < y) active = c; });
		var inTour = narrowQuery.matches ? tour.getBoundingClientRect().top < innerHeight * 0.5 : morphT >= 0.98;
		// The tour begins at its first chapter: beside the points above it the page keeps its own colors, and the device
		// the hero's screenshot.
		var started = chapters[0].querySelector("h2").getBoundingClientRect().top < innerHeight * 0.85;
		return { active: active, started: started, inTour: inTour && started && after.getBoundingClientRect().top > innerHeight * 0.6 };
	}
	var tiedWas = false;
	function pick() {
		clearTimeout(pickTimer); pickTimer = 0;
		morph();
		var at = standing(), active = at.active, inTour = at.inTour;
		pickedAs = headedFor = active.dataset.key + inTour;
		// A narrow window keeps the app's own colors throughout: the chapters' accents go with the device beside the text.
		applyAccent(inTour && !narrowQuery.matches ? active.dataset.accent : null);
		heroShot.classList.toggle("gone", morphT >= 0.98 && at.started);
		var importLive = inTour && active === byKey.import;
		if (importLive && !importRunning) importStart(byKey.import.dataset.tab);
		if (!importLive && importRunning) importStop();
		var tied = morphT >= 0.98;
		if (active !== current) { leave(current); current = active; seat(); render(); }
		else if (tied !== tiedWas) { if (ownMode() && !narrowQuery.matches) render(); else refreshLoupe(true); }
		tiedWas = tied;
		walk(true);
	}
	// While the page scrolls, the device follows on every frame, which is cheap. A change of chapter is not: it redraws the
	// screen and recolors the page. So it waits a moment for the scrolling to settle on a chapter, and a fast scroll past
	// several of them, or all the way back to the top, changes nothing on its way and leaves the frames to the device.
	var pickTimer = 0, pickedAs = "", headedFor = "";
	function scrolled() {
		morph();
		var at = standing();
		heroShot.classList.toggle("gone", morphT >= 0.98 && at.started);
		var now = at.active.dataset.key + at.inTour;
		// Back at the hero nothing waits: the device has to be the hero's tablet by the time it lands there.
		if (now !== pickedAs && morphT < 0.98) { pick(); return; }
		if (now !== headedFor) { headedFor = now; clearTimeout(pickTimer); pickTimer = now === pickedAs ? 0 : setTimeout(pick, 90); }
		if ((morphT >= 0.98) !== tiedWas) { tiedWas = morphT >= 0.98; if (ownMode() && !narrowQuery.matches) render(); else refreshLoupe(true); }
	}
	function leave(ch) {
		if (!ch) return;
		if (ch.dataset.key === "share") { shareReset(); setTabUI("share", "setlist", false); }
		if (ch.dataset.key === "read") page = 0;
		if (ch.dataset.key === "backing" && playing) setPlaying(false);
	}
	function screenFor(ch) {
		var key = ch.dataset.key, tab = ch.dataset.tab;
		// The visitor's own screen, where it is the one shown (ownQuery). Beside
		// the text it is so once the tour has begun: before that the device is the hero's tablet, leaving it.
		var mine = ownMode() && (narrowQuery.matches || morphT >= 0.98) ? narrowShape() : null;
		if (key === "backing") return tab === "style" ? ["style", mine || "phone", !!mine] : ["song", mine || "tablet", !!mine];
		if (key === "share") return tab === "pdf" ? ["pdf", mine || "tablet", !!mine] : tab === "link" ? ["song", mine || "phone", !!mine] : ["setlist", mine || "tablet", !!mine];
		if (key === "read") return ["song", mine || { size: "laptop", draw: "tablet", audience: "phone" }[tab], !!mine];
		return [ch.dataset.screen, mine || ch.dataset.shape, !!mine];
	}
	// The next screen is laid out a moment after the ghost, which is seen until then, so that no frame has to do both.
	// Its first frame is transparent: the browser would count its new layout as the page shifting, seen or not.
	function relaid(layer) {
		var over = ghost, mine = turn;
		layer.style.contentVisibility = "hidden"; waiting = layer;
		requestAnimationFrame(function () { requestAnimationFrame(function () {
			if (mine !== turn) return;
			layer.style.opacity = "0"; layer.style.contentVisibility = "";
			// What is drawn over the song's words, or shown of them, is placed by where they are, which is known only now.
			if (inTab("draw") || inTab("audience")) showPage();
			requestAnimationFrame(function () {
				if (mine !== turn) return;
				layer.style.opacity = ""; waiting = null;
				resizing.push(over.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out", fill: "forwards" }));
			});
		}); });
	}
	// A screen that another one replaces on the same device fades away over it.
	function fadeOut(layer) {
		if (!layer.animate) return;
		layer.classList.add("out");
		layer.leaving = layer.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 350, easing: "ease-out" });
		layer.leaving.onfinish = function () { layer.classList.remove("out"); };
	}
	function sizedBy() { return [device.dataset.shape, device.dataset.own || "", device.dataset.tv || ""].join(); }
	function render() {
		if (!current) return;
		chapters.forEach(function (c) { c.classList.toggle("active", c === current); });
		var key = current.dataset.key, sc = screenFor(current), was = narrowQuery.matches ? null : frameBox(), sized = sizedBy();
		var tv = inTab("audience") ? "1" : "";
		if (was && sized !== [sc[1], sc[2] ? "1" : "", tv].join()) was.ghost = ghostOf();
		screen.dataset.ch = key;
		if (key === "share") screen.querySelectorAll('img[loading="lazy"]:not([src*="/covers/"])').forEach(function (img) { img.loading = "eager"; });
		if (device.dataset.shape !== sc[1]) { device.dataset.shape = sc[1]; page = 0; }
		device.dataset.own = sc[2] ? "1" : ""; device.dataset.tv = tv;
		// A device on its way to the same shape keeps going.
		var resized = sized !== sizedBy();
		if (resized) fit(was); else if (!resizing.length) fit();
		if (key === "share" && current.dataset.tab === "setlist" && !slTimers.length) slPlay();
		screen.querySelectorAll(".layer:not(.hero-shot)").forEach(function (l) {
			var on = l.dataset.screen === sc[0], wasOn = l.classList.contains("on");
			if (on && resized && ghost) relaid(l);
			else if (on || resized) { if (l.leaving) l.leaving.cancel(); l.classList.remove("out"); }
			else if (wasOn && was && !reduced.matches && !device.classList.contains("landing")) fadeOut(l);
			l.classList.toggle("on", on);
		});
		setSheet(key === "tools" ? current.dataset.tab : null);
		// The editor is scrolled to what the loupe magnifies: the first verse under the Chords and Sync tabs, its first line
		// typed into under Chords, and, on a phone, past the song's styles to the intro under the others.
		// Like the song's pages below, it is measured only when it is the screen on show.
		var edBody = screen.querySelector(".ed .ae-body"), edTab = byKey.editor.dataset.tab;
		edBody.classList.toggle("typing", edTab === "chords");
		if (key === "editor") {
			var edTop = edTab === "parts" || edTab === "styles" ? edBody.querySelectorAll(".ae-label")[1] : $("ed-line1").closest(".ae-part");
			fitActs();
			var edAt = sc[1] === "phone" || edTop.className === "ae-part" ? edTop.offsetTop - edBody.offsetTop : 0;
			// On a low screen the intro would still be under its foot: it is scrolled to then.
			var edHead = edTop.className === "ae-part" ? null : edBody.querySelector(".ae-intro").closest(".ae-head");
			if (edHead && edHead.offsetTop + 2 * edHead.offsetHeight - edBody.offsetTop - edAt > edBody.clientHeight) edAt = edHead.closest(".ae-part").offsetTop - edBody.offsetTop;
			edBody.scrollTop = edAt;
		}
		var tsWas = sv.style.getPropertyValue("--ts") || "1";
		if (!inTab("audience")) sv.style.setProperty("--ts", key === "read" ? textSizes[sizeIndex] : 1);
		sv.classList.toggle("drawing", inTab("draw")); sv.classList.toggle("performing", inTab("audience"));
		if (sv.style.getPropertyValue("--ts") !== tsWas) framePage();
		if (key !== "read") page = 0;
		if (sc[0] === "song") requestAnimationFrame(showPage);
		// The strokes and the audience's page are there with the screen itself, not a moment after it.
		if (inTab("draw") || inTab("audience")) showPage();
		refreshLoupe(true);
		followLoupe(750);
	}
	var queued = false;
	addEventListener("scroll", function () { if (!queued) { queued = true; requestAnimationFrame(function () { queued = false; scrolled(); walk(); placeLoupe(); placeCard(); }); } }, { passive: true });
	// A narrow window that only changes its height, as a phone's browser does while its address bar comes and goes, keeps
	// everything where it is. Turning the phone can change its kind of screen, and with it every chapter's.
	var sizedFor = innerWidth, kindWas = ownMode() && narrowShape();
	addEventListener("resize", function () {
		var was = view(); seen = null;
		if (narrowQuery.matches && innerWidth === sizedFor) return;
		// Beside the text, the bar only moves the device, by its style, and the ring and the line to it go with it.
		if (coarse.matches && innerWidth === sizedFor && view().low === was.low && view().tall === was.tall) { pick(); followLoupe(700); return; }
		sizedFor = innerWidth; morphEnd = null;
		var kind = ownMode() && narrowShape();
		if (kind !== kindWas) { kindWas = kind; fitTabs(); fitWalks(); render(); fitSize(); fillDocks(); pick(); return; }
		fitTabs(); fitWalks(); fit(); fitActs(); fitSize(); fillDocks(); pick(); showPage(); followLoupe(700);
	});
	// ---------- Sections are checkpoints ----------
	// The page is the hero, the tour's opening points, its chapters, and the sections after it. Turning a phone, folding or
	// unfolding a screen, or resizing a window lays all of them out again at other heights, so the visitor is taken back
	// to the start of the one they were reading, where it opens: a chapter as a link to it opens it, beside the device.
	// The one being read is noted as the page scrolls, and not while the window changes, since the page moves under the
	// visitor then; nor by the jump back, so a short section after it never takes its place.
	var checkpoints = [null, tour].concat(chapters, [].slice.call(after.querySelectorAll(":scope > section")));
	function checkpointTop(at) {
		if (!at) return 0;
		var top = at.getBoundingClientRect().top + scrollY;
		if (chapters.indexOf(at) !== -1) return narrowQuery.matches ? top - headerH() - 16 : top - 73 - innerHeight * 0.12;
		return top - headerH();
	}
	var reading = null, restoring = 0, restoredY = -1, sizedAs = [innerWidth, innerHeight];
	function note() {
		if (restoring || (restoredY >= 0 && Math.abs(scrollY - restoredY) < 2)) return;
		restoredY = -1;
		// The one whose start has passed the line at which a chapter is taken to be read.
		var y = line();
		reading = null;
		checkpoints.forEach(function (at) { if (at && at.getBoundingClientRect().top <= y) reading = at; });
	}
	function restore() {
		restoring = 0;
		var y = Math.max(0, Math.round(checkpointTop(reading)));
		restoredY = Math.min(y, d.documentElement.scrollHeight - innerHeight);
		scrollTo({ top: y, behavior: "instant" });
		pick();
	}
	addEventListener("scroll", function () { requestAnimationFrame(note); }, { passive: true });
	// Only a change of width, or of height on a window that is resized rather than a phone's browser showing or hiding
	// its address bar, is a new layout.
	addEventListener("resize", function () {
		var w = innerWidth, h = innerHeight;
		if (w === sizedAs[0] && (coarse.matches || h === sizedAs[1])) return;
		sizedAs = [w, h];
		hold(250);
	});
	function hold(ms) { clearTimeout(restoring); restoring = setTimeout(restore, ms); }
	// Some browsers tell of a turn before the window is resized, and move the page first.
	if (window.screen.orientation) window.screen.orientation.addEventListener("change", function () { hold(500); });
	function arranged() { kindWas = ownMode() && narrowShape(); fitWalks(); seat(); render(); fitSize(); fillDocks(); pick(); }
	narrowQuery.addEventListener("change", arranged);
	ownQuery.addEventListener("change", arranged);
	setBpm(songTempo);
	setTabUI("import", srcOrder[0], false);
	chapters.forEach(function (ch) { renderLoupe(ch, true); });
	fitTabs(); fitWalks(); fit(); pick();
	// The device, and the chapters' copies of it on a narrow window, which are made then, stay hidden over the hero's own tablet until the page has settled and its copy of the hero's screenshot
	// is decoded, so that neither a stale position nor the library under the screenshot is ever seen.
	addEventListener("load", function () {
		var shot = heroShot.querySelector("img"), ready = shot && shot.decode ? shot.decode().catch(function () {}) : Promise.resolve();
		var fonts = d.fonts ? d.fonts.ready : Promise.resolve();
		Promise.all([ready, fonts]).then(function () {
			fitTabs(); fitWalks(); morphEnd = null; fit(); fitActs(); showPage(); pick(); fillDocks();
			requestAnimationFrame(function () { requestAnimationFrame(function () { fit(); pick(); note(); d.documentElement.classList.remove("booting"); }); });
		});
	});
	// The hero's tablet moves when anything above or beside it is laid out again; the device follows it.
	if (window.ResizeObserver) { var heroWatch = new ResizeObserver(function () { morphEnd = null; morph(); }); heroWatch.observe(heroFrame); heroWatch.observe(d.body); }
	if (d.fonts) d.fonts.ready.then(function () { fitWalks(); morphEnd = null; pick(); });
	// The strokes and the television's words are placed by their letters, whose own font may come only as they are shown.
	if (d.fonts && d.fonts.addEventListener) d.fonts.addEventListener("loadingdone", function () {
		if (!inTab("draw") && !inTab("audience")) return;
		tvShown = ""; showPage(); refreshLoupe(true);
	});

	// For looking at one chapter: ?ch=N (1 to 6) opens the page there, and &tab=name on one of its tabs.
	var q = new URLSearchParams(location.search);
	if (q.get("ch")) {
		var target = chapters[+q.get("ch") - 1];
		if (target) {
			var top = target.getBoundingClientRect().top + scrollY;
			scrollTo(0, narrowQuery.matches ? top - headerH() - 16 : top - 73 - innerHeight * 0.12);
			pick();
			if (q.get("tab")) walkTo(target, q.get("tab"));
		}
	}
}());
