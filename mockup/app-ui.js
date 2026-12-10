// The app's own look, rebuilt from its Compose source (presentation/), for the walkthrough's device: Material icons,
// the tab engraver (song-view TabEngraving.kt and TabStaffLines.kt), the grid's bars (GridBarLayout.kt), and the chord
// diagram (music ChordDiagram.kt). Every length is in dp, the app's own unit, drawn as calc(var(--u) * n).
var APP = (function () {
	function dp(n) { return "calc(var(--u) * " + n + ")"; }
	function esc(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }

	// Material Symbols (outlined and filled), as the app's icons are.
	var paths = {
		back: "M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z",
		close: "M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z",
		more: "M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z",
		star: "M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z",
		starFilled: "M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z",
		less: "M12 8l-6 6 1.41 1.41L12 10.83l4.59 4.58L18 14z",
		moreDown: "M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z",
		play: "M8 5v14l11-7z",
		stop: "M6 6h12v12H6z",
		search: "M15.5 14h-.79l-.28-.27A6.471 6.471 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z",
		sort: "M3 18h6v-2H3v2zM3 6v2h18V6H3zm0 7h12v-2H3v2z",
		filter: "M4.25 5.61C6.27 8.2 10 13 10 13v6c0 .55.45 1 1 1h2c.55 0 1-.45 1-1v-6s3.72-4.8 5.74-7.39A.998.998 0 0 0 18.95 4H5.04c-.83 0-1.3.95-.79 1.61z",
		add: "M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z",
		undo: "M12.5 8c-2.65 0-5.05.99-6.9 2.6L2 7v9h9l-3.62-3.62c1.39-1.16 3.16-1.88 5.12-1.88 3.54 0 6.55 2.31 7.6 5.5l2.37-.78C21.08 11.03 17.15 8 12.5 8z",
		redo: "M18.4 10.6C16.55 8.99 14.15 8 11.5 8c-4.65 0-8.58 3.03-9.96 7.22L3.9 16c1.05-3.19 4.05-5.5 7.6-5.5 1.95 0 3.73.72 5.12 1.88L13 16h9V7l-3.6 3.6z",
		save: "M17 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7l-4-4zm2 16H5V5h11.17L19 7.83V19zm-7-7c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3zM6 6h9v4H6z",
		note: "M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z",
		tools: "M20 8h-3V6c0-1.1-.9-2-2-2H9c-1.1 0-2 .9-2 2v2H4c-1.1 0-2 .9-2 2v10h20V10c0-1.1-.9-2-2-2zM9 6h6v2H9V6zm11 12H4v-3h2v1h2v-1h8v1h2v-1h2v3zm-2-5v-1h-2v1H8v-1H6v1H4v-3h16v3h-2z",
		settings: "M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.488.488 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z",
		tag: "M21.41 11.58l-9-9A2 2 0 0 0 11 2H4c-1.1 0-2 .9-2 2v7c0 .55.22 1.05.59 1.42l9 9c.36.36.86.58 1.41.58.55 0 1.05-.22 1.41-.59l7-7c.37-.36.59-.86.59-1.41 0-.55-.23-1.06-.59-1.42zM5.5 7C4.67 7 4 6.33 4 5.5S4.67 4 5.5 4 7 4.67 7 5.5 6.33 7 5.5 7z",
		translate: "M12.87 15.07l-2.54-2.51.03-.03A17.52 17.52 0 0 0 14.07 6H17V4h-7V2H8v2H1v2h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z",
		tuner: "M8 2v7a4 4 0 0 0 3 3.87V22h2v-9.13A4 4 0 0 0 16 9V2h-2v7a2 2 0 0 1-4 0V2z",
		metronome: "M10.2 3h3.6l4.7 18H5.5L10.2 3zm1.1 2L7.9 19h8.2l-.98-3.75-2.4 2.4-1.06-1.06 3-3L13.1 5h-1.8z",
		cloud: "M19.35 10.04A7.49 7.49 0 0 0 12 4C9.11 4 6.6 5.64 5.35 8.04A5.994 5.994 0 0 0 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24 5-5 0-2.64-2.05-4.78-4.65-4.96zM19 18H6c-2.21 0-4-1.79-4-4 0-2.05 1.53-3.76 3.56-3.97l1.07-.11.5-.95A5.469 5.469 0 0 1 12 6c2.62 0 4.88 1.86 5.39 4.43l.3 1.5 1.53.11A2.98 2.98 0 0 1 22 15c0 1.65-1.35 3-3 3z",
		sync: "M12 4V1L8 5l4 4V6c3.31 0 6 2.69 6 6 0 1.01-.25 1.97-.7 2.8l1.46 1.46A7.93 7.93 0 0 0 20 12c0-4.42-3.58-8-8-8zm0 14c-3.31 0-6-2.69-6-6 0-1.01.25-1.97.7-2.8L5.24 7.74A7.93 7.93 0 0 0 4 12c0 4.42 3.58 8 8 8v3l4-4-4-4v3z",
		edit: "M3 17.25V21h3.75L17.81 9.94l-3.75-3.75L3 17.25zM20.71 7.04a.996.996 0 0 0 0-1.41l-2.34-2.34a.996.996 0 0 0-1.41 0l-1.83 1.83 3.75 3.75 1.83-1.83z",
		drag: "M11 18c0 1.1-.9 2-2 2s-2-.9-2-2 .9-2 2-2 2 .9 2 2zm-2-8c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0-6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm6 4c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z"
	};
	// The app's own drawables (campfire-data.js) where it has one by that name, else the Material icon above.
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
