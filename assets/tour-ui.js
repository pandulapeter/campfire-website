// The app's own look, rebuilt from its Compose source (presentation/), for the tour's device: Material icons,
// the tab engraver (song-view TabEngraving.kt and TabStaffLines.kt), the grid's bars (GridBarLayout.kt), and the chord
// diagram (music ChordDiagram.kt). Every length is in dp, the app's own unit, drawn as calc(var(--u) * n).
var APP = (function () {
	function dp(n) { return "calc(var(--u) * " + n + ")"; }
	function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

	// Material Symbols (outlined and filled), as the app's icons are.
	var paths = {
		close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
		play: "M8 5v14l11-7z",
		stop: "M6 6h12v12H6z",
		metronome: "M10.2 3h3.6l4.7 18H5.5L10.2 3zm1.1 2L7.9 19h8.2l-.98-3.75-2.4 2.4-1.06-1.06 3-3L13.1 5h-1.8z",
		drag: "M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
	};
	// The app's own drawables (tour-data.js) where it has one by that name, else the Material icon above.
	function icon(name, cls) {
		var own = typeof CAMPFIRE !== "undefined" && CAMPFIRE.icons[name];
		if (!own) return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + paths[name] + '"/></svg>';
		return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 ' + own.box[0] + " " + own.box[1] + '" aria-hidden="true">' + own.paths.map(function (p, i) {
			return '<path class="p' + i + '" d="' + p.d + '"' + (p.stroke && !p.fill ? ' fill="none" stroke="currentColor" stroke-width="' + p.stroke + '"' : "") + "/>";
		}).join("") + "</svg>";
	}

	// ---------- The tab engraver: every character of the ASCII tab a column 1.25 "0"s of the fret font wide, the strings
	// drawn through runs of - and |, broken at what stands on them, fret numbers bold and centred on their columns. ----------
	var L = 16, FRET = 0.7 * L, COL = 1.25 * 0.62 * FRET, STRING = Math.round(0.6 * L), CAP = 0.7275 * FRET;
	function tabSVG(lines, chordName) {
		var staff = [], above = [];
		lines.forEach(function (l) { if (/^[A-Za-z]?\|/.test(l.trim()) && /-/.test(l)) staff.push(l.replace(/\s+$/, "")); else if (l.trim() && !staff.length) above.push(l); });
		var cols = Math.max.apply(null, staff.map(function (l) { return l.length; }));
		var chordH = above.length ? 24 : 0, top = chordH + STRING / 2, w = cols * COL + 2, h = chordH + staff.length * STRING + 2;
		var s = '<svg class="tab" viewBox="0 0 ' + w.toFixed(1) + " " + h + '" style="width:calc(var(--u) * ' + w.toFixed(1) + ' * var(--ts, 1))">';
		above.forEach(function (l) {
			var last = -Infinity;
			l.replace(/\S+/g, function (word, at) {
				var x = Math.max(at * COL, last + COL * 0.5);
				s += '<text class="tch" x="' + x.toFixed(1) + '" y="17" data-c="' + esc(word) + '">' + esc(chordName ? chordName(word) : word) + "</text>";
				last = x + word.length * 9.5;
			});
		});
		var strokeW = Math.max(0.08 * COL, 1), lines2 = "", texts = "";
		staff.forEach(function (line, r) {
			var y = top + r * STRING;
			for (var i = 0; i < line.length;) {
				var c = line.charAt(i);
				if (c === "-" || c === "|") {
					var j = i; while (j < line.length && (line.charAt(j) === "-" || line.charAt(j) === "|")) j++;
					var x1 = line.charAt(i) === "|" ? (i + 0.5) * COL : i * COL, x2 = line.charAt(j - 1) === "|" ? (j - 0.5) * COL : j * COL;
					lines2 += "M" + x1.toFixed(1) + " " + y + "H" + x2.toFixed(1);
					i = j;
				} else if (/\d/.test(c)) {
					var k = i; while (k < line.length && /\d/.test(line.charAt(k))) k++;
					texts += '<text class="fret" x="' + (((i + k) / 2) * COL).toFixed(1) + '" y="' + (y + CAP / 2).toFixed(1) + '" data-fret="' + line.slice(i, k) + '">' + line.slice(i, k) + "</text>";
					i = k;
				} else {
					if (c !== " ") texts += '<text class="sname" x="' + ((i + 0.5) * COL).toFixed(1) + '" y="' + (y + CAP / 2).toFixed(1) + '">' + esc(c) + "</text>";
					i++;
				}
			}
		});
		// The bar lines, across every string where each has one.
		var bars = "";
		for (var b = 0; b < cols; b++) if (staff.every(function (l) { return l.charAt(b) === "|"; })) bars += "M" + ((b + 0.5) * COL).toFixed(1) + " " + top + "V" + (top + (staff.length - 1) * STRING);
		return s + '<path class="str" stroke-width="' + strokeW.toFixed(2) + '" d="' + lines2 + bars + '"/>' + texts + "</svg>";
	}

	// ---------- A bar of the grid: one rounded box, its chords in segments as many beats wide as they last, a held beat a
	// faint line, and the repeat's heavy edge and dots. ----------
	var EM = 14.5;
	function gridHTML(bars, repeat, label) {
		var h = '<div class="ap-grid">';
		bars.forEach(function (beats, i) {
			var segs = [];
			beats.forEach(function (b) { if (b === "." && segs.length) segs[segs.length - 1].n++; else segs.push({ c: b, n: 1 }); });
			var cls = "ap-gbar sv-bar-cell" + (i === 0 && repeat ? " rep-start" : "") + (i === bars.length - 1 && repeat ? " rep-end" : "");
			var edge = function (end) { return '<svg class="rpt' + (end ? " end" : "") + '" viewBox="0 0 10 34" preserveAspectRatio="none"><rect x="' + (end ? 6.6 : 1) + '" y="2.2" width="2.4" height="29.6"/><circle cx="' + (end ? 3.4 : 6.6) + '" cy="11.3" r="1.6"/><circle cx="' + (end ? 3.4 : 6.6) + '" cy="22.7" r="1.6"/></svg>'; };
			h += '<div class="' + cls + '" data-bar="' + i + '">' + (i === 0 && repeat ? edge(false) : "") + segs.map(function (sg) {
				return '<span class="ap-gseg" style="min-width:' + dp((sg.n * EM).toFixed(1)) + '"><b class="c" data-c="' + esc(sg.c) + '">' + esc(sg.c) + "</b>" + (sg.n > 1 ? '<i class="hold"></i>' : "") + "</span>";
			}).join("") + (i === bars.length - 1 && repeat ? edge(true) : "") + "</div>";
		});
		return h + (repeat > 1 ? '<span class="ap-gx">x' + repeat + "</span>" : "") + "</div>";
	}

	// ---------- The chord diagram, as the dock draws it: no fingers, the roots in the second accent. ----------
	var OPEN = [4, 9, 2, 7, 11, 4];
	function diagramSVG(shape, rootPc) {
		var w = 56, hgt = 70, top = 0.18 * hgt, bottom = hgt - 0.08 * hgt, gw = w * (1 - 0.22 - 0.08), left = (w - gw) / 2 + 0.07 * w * 0.5;
		var frets = shape ? shape.frets : [-1, -1, -1, -1, -1, -1], played = frets.filter(function (f) { return f > 0; });
		var base = played.length && Math.max.apply(null, played) > 4 ? Math.min.apply(null, played) : 1;
		var span = Math.max(4, played.length ? Math.max.apply(null, played) - base + 1 : 4);
		var sg = gw / 5, fg = (bottom - top) / span, lw = Math.max(0.08 * Math.min(sg, fg), 1), r = Math.min(0.46 * sg, 0.36 * fg), m = Math.min(0.32 * top, 0.32 * sg);
		var s = '<svg class="dg" viewBox="0 0 ' + w + " " + hgt + '">', d = "";
		for (var i = 0; i < 6; i++) d += "M" + (left + i * sg).toFixed(2) + " " + top + "V" + bottom;
		for (var f = 0; f <= span; f++) d += "M" + left + " " + (top + f * fg).toFixed(2) + "H" + (left + gw).toFixed(2);
		s += '<path d="' + d + '" stroke-width="' + lw.toFixed(2) + '"/>';
		if (base === 1) s += '<path d="M' + left + " " + top + "H" + (left + gw) + '" stroke-width="' + (3 * lw).toFixed(2) + '"/>';
		else s += '<text class="base" x="' + (left - 2) + '" y="' + (top + fg * 0.75) + '" font-size="' + (0.7 * fg).toFixed(1) + '">' + base + "</text>";
		// A barre: the first finger on several strings at one fret.
		var barre = null;
		if (shape && shape.fingers) shape.fingers.forEach(function (fi, k) {
			if (fi !== 1 || barre) return;
			var same = []; shape.fingers.forEach(function (g, j) { if (g === 1 && frets[j] === frets[k]) same.push(j); });
			if (same.length > 1) barre = { fret: frets[k], from: same[0], to: same[same.length - 1] };
		});
		if (barre) { var by = top + (barre.fret - base + 0.5) * fg; s += '<rect class="dot" x="' + (left + barre.from * sg - r).toFixed(2) + '" y="' + (by - r).toFixed(2) + '" width="' + ((barre.to - barre.from) * sg + 2 * r).toFixed(2) + '" height="' + (2 * r).toFixed(2) + '" rx="' + r.toFixed(2) + '"/>'; }
		frets.forEach(function (fr, k) {
			var x = left + k * sg, root = fr >= 0 && (OPEN[k] + fr) % 12 === rootPc;
			if (fr < 0) s += '<path class="mute" d="M' + (x - m) + " " + (top / 2 - m) + "l" + 2 * m + " " + 2 * m + "m0 " + -2 * m + "l" + -2 * m + " " + 2 * m + '" stroke-width="' + lw.toFixed(2) + '"/>';
			else if (fr === 0) s += '<circle class="open' + (root ? " root" : "") + '" cx="' + x.toFixed(2) + '" cy="' + (top / 2).toFixed(2) + '" r="' + m.toFixed(2) + '" stroke-width="' + ((root ? 1.5 : 1) * lw).toFixed(2) + '"/>';
			else if (!(barre && fr === barre.fret && k >= barre.from && k <= barre.to && !root)) s += '<circle class="dot' + (root ? " root" : "") + '" cx="' + x.toFixed(2) + '" cy="' + (top + (fr - base + 0.5) * fg).toFixed(2) + '" r="' + r.toFixed(2) + '"/>';
		});
		return s + "</svg>";
	}

	// A fretted chord diagram as the chord sheet draws it (ChordDiagram.kt, drawFretted), W×H dp: the grid 70% of the width,
	// bands of 18% over it and 8% under it, the base fret's number to its left, and the fingers' digits in the dots.
	function chordSVG(shape, rootPc, W, H, digits) {
		var frets = shape ? shape.frets : [-1, -1, -1, -1, -1, -1], fingers = shape && shape.fingers || [0, 0, 0, 0, 0, 0];
		var played = frets.filter(function (f) { return f > 0; });
		var base = played.length && Math.max.apply(null, played) > 4 ? Math.min.apply(null, played) : 1;
		var span = Math.max(4, played.length ? Math.max.apply(null, played) - base + 1 : 4);
		var gw = W * (1 - 0.22 - 0.08), top = H * 0.18, bottom = H - H * 0.08, sg = gw / 5, fg = (bottom - top) / span;
		var thin = Math.max(1, Math.min(sg, fg) * 0.08), labelSize = fg * 0.7, reach = base > 1 ? String(base).length * labelSize * 0.6 + 2 * thin : 0;
		var left = Math.min((W - gw + reach) / 2, W * 0.22), r = Math.min(sg * 0.46, fg * 0.36), m = Math.min(top * 0.32, sg * 0.32);
		var s = '<svg class="dg big" viewBox="0 0 ' + W + " " + H + '" style="width:calc(var(--u) * ' + W + ');height:calc(var(--u) * ' + H + ')">', d = "";
		for (var i = 0; i < 6; i++) d += "M" + (left + i * sg).toFixed(2) + " " + top.toFixed(2) + "V" + bottom.toFixed(2);
		for (var f = 0; f <= span; f++) d += "M" + left.toFixed(2) + " " + (top + f * fg).toFixed(2) + "H" + (left + gw).toFixed(2);
		s += '<path d="' + d + '" stroke-width="' + thin.toFixed(2) + '" stroke-linecap="square"/>';
		if (base === 1) s += '<path d="M' + left.toFixed(2) + " " + top.toFixed(2) + "H" + (left + gw).toFixed(2) + '" stroke-width="' + (3 * thin).toFixed(2) + '" stroke-linecap="square"/>';
		else s += '<text class="base" x="' + (left - r - thin).toFixed(2) + '" y="' + (top + fg * 0.5).toFixed(2) + '" font-size="' + labelSize.toFixed(1) + '" dominant-baseline="central">' + base + "</text>";
		var barre = null;
		fingers.forEach(function (fi, k) {
			if (fi !== 1 || barre) return;
			var same = []; fingers.forEach(function (g, j) { if (g === 1 && frets[j] === frets[k]) same.push(j); });
			if (same.length > 1) barre = { fret: frets[k], from: same[0], to: same[same.length - 1] };
		});
		function digit(x, y, n) { return digits && n ? '<text class="fd" x="' + x.toFixed(2) + '" y="' + y.toFixed(2) + '" font-size="' + (r * 1.2).toFixed(2) + '">' + n + "</text>" : ""; }
		if (barre) {
			var by = top + (barre.fret - base + 0.5) * fg;
			s += '<rect class="dot" x="' + (left + barre.from * sg - r).toFixed(2) + '" y="' + (by - r).toFixed(2) + '" width="' + ((barre.to - barre.from) * sg + 2 * r).toFixed(2) + '" height="' + (2 * r).toFixed(2) + '" rx="' + r.toFixed(2) + '"/>';
		}
		frets.forEach(function (fr, k) {
			var x = left + k * sg, root = fr >= 0 && (OPEN[k] + fr) % 12 === rootPc;
			if (fr < 0) s += '<path class="mute" d="M' + (x - m).toFixed(2) + " " + (top / 2 - m).toFixed(2) + "l" + (2 * m).toFixed(2) + " " + (2 * m).toFixed(2) + "m0 " + (-2 * m).toFixed(2) + "l" + (-2 * m).toFixed(2) + " " + (2 * m).toFixed(2) + '" stroke-width="' + thin.toFixed(2) + '"/>';
			else if (fr === 0) s += '<circle class="open' + (root ? " root" : "") + '" cx="' + x.toFixed(2) + '" cy="' + (top / 2).toFixed(2) + '" r="' + m.toFixed(2) + '" stroke-width="' + ((root ? 1.5 : 1) * thin).toFixed(2) + '"/>';
			else {
				var y = top + (fr - base + 0.5) * fg, inBarre = barre && fr === barre.fret && k >= barre.from && k <= barre.to;
				if (!inBarre || root) s += '<circle class="dot' + (root ? " root" : "") + '" cx="' + x.toFixed(2) + '" cy="' + y.toFixed(2) + '" r="' + r.toFixed(2) + '"/>';
				if (!inBarre || root || k === barre.from) s += digit(x, y, fingers[k]);
			}
		});
		return s + "</svg>";
	}

	return { dp: dp, icon: icon, tabSVG: tabSVG, gridHTML: gridHTML, diagramSVG: diagramSVG, chordSVG: chordSVG, esc: esc };
}());
