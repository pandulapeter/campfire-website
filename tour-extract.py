#!/usr/bin/env python3
# Copies what the home page's tour shows of the app out of the app's repository into assets/tour-data.js, so that its
# screens are drawn in the app's own colors, words, songs, styles, chord shapes, and scales rather than in made-up ones.
# Run it with the app's repository next to this one or named: python3 tour-extract.py [../Campfire] [--fetch-covers]
# With --fetch-covers it also downloads the covers the app has not cached, so the site serves every one of them itself.
import json
import pathlib
import html
import re
import sys

here = pathlib.Path(__file__).resolve().parent
fetch_covers = "--fetch-covers" in sys.argv
named = [arg for arg in sys.argv[1:] if not arg.startswith("--")]
app = pathlib.Path(named[0] if named else here.parent / "Campfire").resolve()
theme = app / "presentation/foundation/src/commonMain/kotlin/com/pandulapeter/campfire/presentation/ui/theme"
resources = app / "presentation/resources/src/commonMain/composeResources"
chordpro = app / "libs/chordpro/src/commonMain/kotlin/com/pandulapeter/campfire/chordpro"
library = app / "tools/screenshots/library/library"


# ---------- Colors: every palette's light and dark roles, and its second accent (the chords' color) ----------
def pairs(text):
	"""Each ColorSchemePair in a file, by the name it is given, as {light: {role: hex}, dark: {...}, chord: [l, d]}."""
	found = {}
	for match in re.finditer(r"val (\w+) = ColorSchemePair\((.*?)\n *\)\n", text, re.S):
		name, body = match[1], match[2]
		halves = re.split(r"dark = darkColorScheme\(", body)
		light = dict(re.findall(r"(\w+) = Color\(0xFF([0-9A-Fa-f]{6})\)", halves[0]))
		dark = dict(re.findall(r"(\w+) = Color\(0xFF([0-9A-Fa-f]{6})\)", halves[1]))
		accents = {key: light.pop(key, None) or dark.pop(key, None) for key in ("lightSecondAccent", "darkSecondAccent")}
		light = {k: "#" + v.upper() for k, v in light.items()}
		dark = {k: "#" + v.upper() for k, v in dark.items()}
		found[name] = {
			"light": light,
			"dark": dark,
			"chord": ["#" + (accents["lightSecondAccent"] or light["primary"][1:]).upper(), "#" + (accents["darkSecondAccent"] or dark["primary"][1:]).upper()],
		}
	return found


schemes = {}
schemes.update({"Campfire": pairs((theme / "CampfireColorScheme.kt").read_text())["CampfireColorScheme"]})
schemes.update(pairs((theme / "MaterialColorSchemes.kt").read_text()))
schemes["Orange"] = pairs((theme / "OrangeColorScheme.kt").read_text())["OrangeColorScheme"]
schemes["Gray"] = pairs((theme / "GrayColorScheme.kt").read_text())["GrayColorScheme"]
for name, scheme in schemes.items():
	assert "primary" in scheme["light"] and "surfaceContainerHigh" in scheme["dark"], name


# ---------- Words: the app's English strings the screens show ----------
def strings(language=""):
	"""The app's strings in a language (English without one), a plural as its forms by quantity."""
	text = (resources / ("values" + ("-" + language if language else "")) / "strings.xml").read_text()
	clean = lambda value: html.unescape(re.sub(r"\\(['\"])", r"\1", value))
	table = {name: clean(value) for name, value in re.findall(r'<string name="(\w+)">(.*?)</string>', text, re.S)}
	for name, body in re.findall(r'<plurals name="(\w+)">(.*?)</plurals>', text, re.S):
		table[name] = {quantity: clean(value) for quantity, value in re.findall(r'<item quantity="(\w+)">(.*?)</item>', body, re.S)}
	return table


english = strings()
wanted = [
	"songs", "setlists", "backing", "settings", "metronome", "tuner", "chords", "scales", "songs_search", "import_files",
	"import_preview_import", "songs_paste_from_clipboard", "song_details_dock_key_short", "song_details_capo",
	"song_details_tempo", "song_details_text_size", "backing_view_text", "backing_view_visual", "song_editor_preview",
	"song_editor_undo", "done", "share_or_export", "print_format", "print_format_link", "print_format_pdf", "share_create",
	"share_copy", "backing_count_in", "backing_add_track", "backing_track_mute", "backing_track_solo", "backing_groove",
	"backing_groove", "backing_chart", "backing_drums", "backing_pad", "backing_keys", "backing_save_as_song",
	"scales_chords", "scales_relative_minor", "scales_also_called", "backing_kick", "backing_snare", "backing_tracks",
	"backing_steps_quarters", "backing_steps_eighths", "backing_pattern_length", "backing_hold", "instrument_guitar",
	"instrument_bass", "instrument_ukulele", "instrument_tuning_standard", "metronome_sound_hi_hat", "backing_organ",
	"setlists_countdown", "song_details_section_abc", "song_details_section_tab", "song_editor_section_intro",
	"song_details_scales_over", "save", "song_editor_redo", "visual_add_line", "song_editor_section_verse",
	"song_details_chord_shape_choose", "song_details_chord_scales", "scales_sevenths", "scales_mode_of",
	"song_details_dock_tempo", "song_details_overrides_kept_app", "tuner_strings", "tuner_mode_chromatic", "tuner_flat",
	"tuner_sharp", "tuner_strings_description", "tuner_target_frequency", "tuner_frequency", "tuner_in_tune",
	"tuner_reference_pitch_value", "close", "tuner_play_a_note",
	"settings_sync_connect_dropbox", "settings_sync_connect_google_drive", "settings_sync_last_synced_moments_ago",
	# The song's menu and the Share song screen
	"songs_choose_setlists", "settings_preferences", "song_details_song_info", "songs_edit_song", "songs_delete_song",
	"songs_share_song", "songs_artist_and_title", "share_send", "print_format_link_description", "print_format_chordpro",
	"print_format_chordpro_description", "print_format_pdf_description", "share_not_shared_song", "share_creating",
	"share_shared_on", "share_save_qr_code", "share_stop", "share_link_copied",
	# The Backing screen
	"backing_groove_titled", "backing_steps_triplets", "backing_steps_sixteenths", "song_editor_insert_tempo",
	"backing_section_untitled", "backing_section_passes", "backing_section_pass", "backing_add_section",
	# Setlists and imports
	"songs_create_song", "import_progress_reading_page", "import_review_from", "songs_paste_converted", "import_loading_title", "import_progress_reading", "import_progress_title", "import_progress_importing", "import_progress_count", "import_progress_wait", "import_preview_title", "import_preview_imported", "cancel",
	"setlists_total_duration", "setlists_total_duration_minimum", "setlists_countdown_tomorrow", "setlists_choose_songs", "tools", "songs_new_song", "songs_import", "import_from_web", "import_paste",
]
wanted += ["backing_pattern_bars", "import_result_songs", "import_result_setlists", "tuner_cents"]


# ---------- Songs ----------
def directives(text):
	return {k: v.strip() for k, v in re.findall(r"^\{(\w+):\s*(.*?)\}$", text, re.M)}


amazing = (library / "songs/john_newton-amazing_grace.cho").read_text()
# The library's copy holds the first two verses. The hymn's other four (Newton's third to fifth, 1779, and the verse
# sung last since 1829, all public domain) are added in the same chords, so the song fills a screen as a long one does.
assert amazing.rstrip().endswith("{end_of_verse}")
more_verses = [
	["Through [G]many [G7]dangers, [C]toils, and [G]snares", "I have already [D]come;", "'Tis [G]grace hath [G7]brought me [C]safe thus [G]far,", "And [Em]grace will [D]lead me [G]home."],
	["The [G]Lord has [G7]promised [C]good to [G]me,", "His word my hope se[D]cures;", "He [G]will my [G7]shield and [C]portion [G]be", "As [Em]long as [D]life en[G]dures."],
	["Yea, [G]when this [G7]flesh and [C]heart shall [G]fail,", "And mortal life shall [D]cease,", "I [G]shall pos[G7]sess, with[C]in the [G]veil,", "A [Em]life of [D]joy and [G]peace."],
	["When [G]we've been [G7]there ten [C]thousand [G]years,", "Bright shining as the [D]sun,", "We've [G]no less [G7]days to [C]sing God's [G]praise", "Than [Em]when we'd [D]first be[G]gun."],
]
amazing = amazing.rstrip() + "".join("\n\n{start_of_verse}\n" + "\n".join(verse) + "\n{end_of_verse}" for verse in more_verses) + "\n"
home_on_the_range = (resources / "files/demo/traditional_american-home_on_the_range_my_western_home.cho").read_text()
rising_sun = (resources / "files/demo/traditional_american-house_of_the_rising_sun.cho").read_text()


def without_notes(text):
	"""A .cho without the notes for its editors (lines starting with a hash) nor the cover's address."""
	return "\n".join(line for line in text.split("\n") if not line.startswith("#") and not line.startswith("{meta: cover"))


# The library the store screenshots show, sorted by artist as they are: title, artist, key, tempo, time, the file, its
# language, its tags, and its cover. A cover is the file the app caches it in, named by the SHA-256 of its address
# (CoverArtRepositoryImpl.kt), copied into assets/covers/ as a JPEG. A cover the app has not cached stays as it is in
# assets/covers/ if it is there already, and is otherwise downloaded from its address when that is asked for, for the
# English songs, which are the ones the tour lists. Every cover is then cut down to the size it is drawn at (see sized below).
import hashlib
import shutil
covers_in = app / "tools/screenshots/library/covers"
covers_out = here / "assets/covers"
covers_out.mkdir(exist_ok=True)


def fetch_cover(address, target):
	"""Downloads an image and saves it as a small JPEG. False if it is not there or is not an image."""
	import time
	import urllib.request
	try:
		with urllib.request.urlopen(urllib.request.Request(address, headers={"User-Agent": "cover-fetch/1.0"}), timeout=30) as reply:
			data = reply.read()
	except Exception as error:
		print("no cover:", address, error)
		return False
	if not (data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n"):
		print("not an image:", address)
		return False
	target.write_bytes(data)
	if not shrink(target):
		target.unlink()
		return False
	time.sleep(0.3)
	return True


def shrink(target):
	"""Makes a cover a JPEG no larger than any list draws one. False if it is not an image."""
	return sized(target, SETLIST_COVER)


# A cover is drawn 42 units of the device across in the song list and 58 in a setlist (tour.css), and a unit is at most
# about 0.85 CSS pixels at a phone's width, where screens are the sharpest, and 0.7 beside the text on a wide one. So
# 96 pixels cover the list and 128 a setlist on a 3x phone and on a 2x laptop, and each cover is saved at the larger of
# the sizes it is drawn at.
LIST_COVER = 96
SETLIST_COVER = 128


def sized(target, size):
	"""Saves a cover as a JPEG at most size pixels across, never larger than it is. False if it is not an image."""
	import subprocess
	width = re.search(r"pixelWidth: (\d+)", subprocess.run(["sips", "-g", "pixelWidth", str(target)], capture_output=True, text=True).stdout)
	if not width:
		return False
	if int(width[1]) <= size and target.read_bytes()[:3] == b"\xff\xd8\xff":
		return True
	return not subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "70", "-Z", str(min(size, int(width[1]))), str(target)], capture_output=True).returncode


rows = []
for file in sorted((library / "songs").glob("*.cho")):
	text = file.read_text()
	meta = directives(text)
	cover = re.search(r"^\{meta: cover (https?://\S+)\}$", text, re.M)
	language = re.search(r"^\{meta: language (\w+)\}$", text, re.M)
	cover_name = ""
	if cover:
		name = hashlib.sha256(cover[1].strip().encode()).hexdigest()
		if (covers_in / name).is_file():
			shutil.copyfile(covers_in / name, covers_out / (name + ".jpg"))
			shrink(covers_out / (name + ".jpg"))
			cover_name = name + ".jpg"
		elif (covers_out / (name + ".jpg")).is_file() or (fetch_covers and language and language[1] == "en" and fetch_cover(cover[1].strip(), covers_out / (name + ".jpg"))):
			cover_name = name + ".jpg"
	meta["tags"] = re.findall(r"^\{tag: (.*?)\}$", text, re.M)
	meta["cover"] = cover_name
	rows.append([meta.get("title", file.stem), meta.get("artist", ""), meta.get("key", ""), meta.get("tempo", ""), meta.get("time", ""), file.name, language[1] if language else "", meta["tags"], meta["cover"]])
rows.sort(key=lambda row: (row[1].lower(), row[0].lower()))
by_file = {row[5]: row for row in rows}

setlist = json.loads((library / "setlists/friday_night_by_the_lake.setlist.json").read_text())
setlist = {"title": setlist["title"], "description": setlist.get("description", ""), "date": setlist.get("date"),
           "songs": [by_file[entry["file"]][:5] + [by_file[entry["file"]][8], directives((library / "songs" / entry["file"]).read_text()).get("duration", "")] for entry in setlist["songs"]]}


# ---------- Backing styles, in the order the app offers them ----------
order = re.findall(r'^\s+"([\w-]+)",$', (app / "presentation/music/src/commonMain/kotlin/com/pandulapeter/campfire/presentation/ui/backing/BuiltInBackingStyles.kt").read_text(), re.M)
styles = []
for style_id in order:
	text = (resources / "files/backing" / (style_id + ".cho")).read_text()
	# A groove's head line, as the app writes it now and as it wrote it before grooves became blocks.
	head = re.search(r'\{x_campfire_(?:start_of_groove|groove|style): (?:label|name)="(.*?)" time="(.*?)"(?: swing="(.*?)")?[^}]*\}', text)
	assert head, "No groove in " + style_id + ".cho"
	tracks = [[header.strip(), steps.strip()] for header, steps in re.findall(r"\{x_campfire_track:\s*([^:]+):\s*(.*?)\}", text)]
	styles.append({"id": style_id, "name": head[1], "time": head[2], "swing": head[3], "tracks": tracks})


# ---------- Guitar chord shapes: every shape of every chord the tour could need ----------
table = (chordpro / "voicings/GuitarChordTable.kt").read_text()
guitarAll = {}
for chord, frets, fingers in re.findall(r'"(\S+) frets ([x\d ]+?) fingers ([\d ]+)"', table):
	shape = {"frets": [-1 if f == "x" else int(f) for f in frets.split()], "fingers": [int(f) for f in fingers.split()]}
	guitarAll.setdefault(chord, []).append(shape)
roots = ["C", "C#", "Db", "D", "D#", "Eb", "E", "F", "F#", "Gb", "G", "G#", "Ab", "A", "A#", "Bb", "B"]
# Every shape in the table, in its order, the first being the one a song draws, for the dock's diagrams, the chord
# sheet's grid, and the scale sheet's chords.
allShapes = {root + quality: guitarAll[root + quality] for root in roots for quality in ("", "m", "7", "maj7", "m7", "dim", "m7b5") if root + quality in guitarAll}


# ---------- Scales ----------
scales = []
for scale_id, family, semitones, degrees, rest in re.findall(r'scale\(\s*"(\w+)", ScaleFamily\.(\w+), "([\d ]+)", "([^"]+)"(.*?)\),?\n', (chordpro / "scales/Scales.kt").read_text(), re.S):
	aliases = re.findall(r'"([^"]+)"', (re.search(r"listOf\((.*?)\)", rest, re.S) or [None, ""])[1])
	scales.append({"id": scale_id, "family": family, "semitones": [int(s) for s in semitones.split()], "degrees": degrees.split(), "aliases": aliases})


# ---------- Icons: the app's own vector drawables, as SVG path data on their viewport ----------
icons = {}
for xml in sorted((resources / "drawable").glob("ic_*.xml")):
	text = xml.read_text()
	box = re.search(r'viewportWidth="([\d.]+)"\s+android:viewportHeight="([\d.]+)"', text)
	parts = re.findall(r'<path\b(.*?)/>', text, re.S)
	if not box or not parts:
		continue
	icons[xml.stem[3:]] = {"box": [float(box[1]), float(box[2])], "paths": [
		{"d": re.search(r'pathData="([^"]+)"', part)[1], "fill": bool(re.search(r'fillColor=', part)), "stroke": (re.search(r'strokeWidth="([\d.]+)"', part) or [None, None])[1]}
		for part in parts if 'pathData="' in part]}

# The tags' colors (TagColor.kt) and which color the screenshot library gives each tag.
tag_colors = {name.lower(): ["#" + light, "#" + dark] for name, light, dark in re.findall(r'(\w+)\("\w+", light = Color\(0xFF(\w{6})\), dark = Color\(0xFF(\w{6})\)\)', (app / "presentation/design-system/src/commonMain/kotlin/com/pandulapeter/campfire/presentation/ui/components/labels/TagColor.kt").read_text())}
preferences = json.loads((app / "tools/screenshots/library/preferences/preferences.json").read_text())


# Only what the tour draws goes out: the strings and icons its scripts name, the palettes its chapters are in, and the
# covers its lists show.
scripts = (here / "assets/tour.js").read_text() + (here / "assets/tour-ui.js").read_text()


def named(name):
	return re.search(r"(?<![\w$])" + re.escape(name) + r"(?![\w$])", scripts) is not None


gone = [key for key in re.findall(r"UI\.(\w+)", scripts) + re.findall(r'(?:ui|plural)\("(\w+)"', scripts) if key not in english]
assert not gone, f"the tour's scripts name strings the app no longer has: {gone}"
wanted = [key for key in dict.fromkeys(wanted + re.findall(r"UI\.(\w+)", scripts) + re.findall(r'(?:ui|plural)\("(\w+)"', scripts)) if key in english and named(key)]


def words(language=""):
	"""The app's words the tour's screens show, in a language: its strings and its names of the scales, English where it has none."""
	table = strings(language)
	return {
		"ui": {key: table.get(key, english[key]) for key in wanted},
		"scaleNames": {scale["id"]: table.get("scale_" + scale["id"], english.get("scale_" + scale["id"], scale["id"])) for scale in scales},
	}


def write_words(target, language=""):
	found = words(language)
	target.parent.mkdir(exist_ok=True)
	target.write_text("// Written by tour-extract.py from the app's strings: the app's words the home page's tour shows" + (", in " + language if language else "") + ".\n"
		+ "CAMPFIRE.ui = " + json.dumps(found["ui"], ensure_ascii=False, indent="\t") + ";\n"
		+ "CAMPFIRE.scaleNames = " + json.dumps(found["scaleNames"], ensure_ascii=False, indent="\t") + ";\n")


# English beside the data, and every other language of the app in a folder named after it, where localize.py finds the
# file for that language's pages.
write_words(here / "assets/tour-words.js")
languages = sorted(folder.name[7:] for folder in resources.glob("values-*") if (folder / "strings.xml").is_file())
for language in languages:
	write_words(here / "assets" / language / "tour-words.js", language)
icons = {key: value for key, value in icons.items() if named(key)}
page = (here / "index.html").read_text()
schemes = {name: scheme for name, scheme in schemes.items() if name == "Campfire" or 'data-accent="' + name + '"' in page}
shown = [row for row in rows if row[6] == "en"]
listed = {row[8] for row in shown} | {song[5] for song in setlist["songs"]}
in_setlist = {song[5] for song in setlist["songs"]}
for cover in covers_out.glob("*.jpg"):
	if cover.name not in listed:
		cover.unlink()
	elif cover.name not in in_setlist:
		sized(cover, LIST_COVER)

data = {
	"schemes": schemes,
	"songs": {
		"amazingGrace": without_notes(amazing),
		"homeOnTheRange": without_notes(home_on_the_range),
		"houseOfTheRisingSun": without_notes(rising_sun),
	},
	# Only the songs in English, as the store screenshots filter the list.
	"library": [row[:5] + row[7:9] for row in shown],
	"librarySize": len(rows),
	"setlist": setlist,
	"styles": styles,
	"guitarAll": allShapes,
	"scales": scales,
	"icons": icons,
	"tagColors": {tag: tag_colors.get(color) for tag, color in preferences.get("tagColors", {}).items()},
}
(here / "assets/tour-data.js").write_text("// Written by tour-extract.py from the app's repository: what the home page's tour shows of the app.\nvar CAMPFIRE = " + json.dumps(data, ensure_ascii=False, indent="\t") + ";\n")
print(f"Wrote assets/tour-data.js: {len(schemes)} palettes, {len(wanted)} strings in {len(languages) + 1} languages, {len(rows)} songs, {len(styles)} styles, {len(allShapes)} chords' shapes, {len(scales)} scales, {len(icons)} icons, {len(listed - {""})} covers.")
