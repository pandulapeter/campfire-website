# Live demo home page: handover and rough plan

Status on 2026-12-10: concept agreed, no embedded app (see below), six rounds of a static mockup made (round 6, the
song page, Songs screen, and visual editor laid out as the app lays them out, awaiting review), nothing changed in the app's repository. This file is a working note, not part of the site; delete it once the work is done or moved elsewhere.

## The idea

Campfire has outgrown a home page of sections beside screenshots, most of all since Backing and the Groovebox, which no
screenshot can show. The new home page pins a device in the middle that runs the real web app in a demo mode, and the
page scrolls past it in chapters, each telling the device what to show. One song, Amazing Grace, carries the visitor
from a cluttered chords web page to its backing track and the Groovebox.

## What was decided

- **One song, one journey.** Amazing Grace (John Newton, public domain; G, 3/4) is the only song in the foreground.
- **The journey starts at a fake chords website** full of ads and popups; pasting its address cleans it up into the
  song. This replaces the earlier idea of dropping a PDF onto the device, which is dropped.
- **The device morphs** between phone, tablet, and laptop as chapters change. This was the best-liked part.
- **Controls live in the page copy** (text size, transpose, Play) and drive the device.
- **Backing leads into the Groovebox** as one continuous move, the playhead still running.
- **No theme chapter.** The site's colors change per chapter instead, with Campfire's own at the top and the bottom.
- **Flows play by themselves** where a click would not show them well, such as the import from a web page.
- **The embedded app is fenced in:** final-looking UI, with only what the chapter shows responding.
- **Small screens must be supported.** A simpler version there is acceptable.
- **No embedded app.** Decided after round 4: the device shows HTML stand-ins and screenshots, built from the app's own
  data so that they look and behave like it. The live app stays one tap away ("Open the web app"). The sections below on
  the live app's feasibility and its plan are kept as the record of why.

## Where it stands

The mockup became the site's own files after round 7 and was removed (its rounds are in the history, last at
`d8c9415`). The page is `next/index.html`, served at `/next/` and linked from nowhere, with its styles and scripts in
`assets/tour*`; it replaces `index.html` once the English version is agreed. `?ch=N` and `&tab=name` still open it at a
chapter. What follows describes the mockup as it was, and holds for the page except where this section says otherwise.

- After the tour the page keeps the live page's feature list, download section, and footer. The Notation example is
  gone: the toolbox chapter's chord control transposes and switches between the six notations instead. The four
  highlights (every platform, offline, uncluttered, no ads) head the tour's text column, two by two, with the device
  beside them still showing the hero's screenshot in the site's own colors; the first chapter starts under them.
- **Small screens.** The pinned screen with text scrolling under it was dropped: it left too little room for either.
  Under 860 px each chapter is a card holding its heading, its tabs, the screen, the control, and then the text. One
  live screen is moved into the chapter being read; the others show a still copy of it.
- Still to do, in order: page weight (the data file holds more than the page shows), what the page is without
  JavaScript, light mode, a real shared link for the QR code, then translations, last.

## The mockup

`mockup/index.html` (round 7), with rounds 1 to 4 and 6 beside it as `index-v1.html` to `index-v4.html` and
`index-v6.html`, on this branch
(`live-demo-plan`) only, so that neither they nor this file are published with `main`. `mockup/assets` is a symlink to
`assets/`. Serve the repository locally (`python3 -m http.server`) and open `/mockup/`. `?ch=N` (1 to 6) opens it at a
chapter, and `&tab=name` at one of its tabs.

Everything in the device is an HTML stand-in, except the PDF export, a screenshot of another song; playback is silent.

Since round 5 the stand-ins are drawn from the app's own data, copied out of its repository (next to this one) by
`mockup/extract.py` into `mockup/campfire-data.js`, and the song's staves engraved by `mockup/engrave.js` (the app's
abc2svg, as the root `engrave.js` does for the home page) into `mockup/campfire-staves.js`. Run both after the app
changes:

- Colors: every palette of `CampfireColorScheme.kt`, `MaterialColorSchemes.kt`, `OrangeColorScheme.kt`, and
  `GrayColorScheme.kt`, light and dark, with the chords in each palette's second accent.
- Words: the app's English strings for everything the screens label (Songs, Key of G, Visual, Count-in, …).
- Amazing Grace as the store screenshots' library has it (`tools/screenshots/library`): its intro grid with its repeat,
  sheet music, picking tab, and verses, laid out in the file's order. `extract.py` adds the hymn's four other public
  domain verses, in the same chords, so the song fills a laptop's columns. The library is that library's English songs by
  artist, and the setlist its "Friday Night by the Lake". The web page imports Amazing Grace; the PDF and the ChordPro
  file are the app's two demo songs (House of the Rising Sun, Home on the Range).
- The Groovebox: the built-in grooves in the song's meter, in the app's order (Waltz, then Waltz ballad), each track as
  its `.cho` writes it. A tap goes through what a step can be; the app opens a list of those instead.
- Chord diagrams: the first, default shape of each chord in `GuitarChordTable.kt`. Scales: names, degrees, and other
  names from `Scales.kt`, the chords in a scale worked out from its steps.

Since round 6 the three main screens follow the app's layout code, read from its Compose sources, and the current
render of Amazing Grace (`tools/screenshots/renders/Website/tablet-song-*.png`), with the devices at the app's own
widths (440, 1376, and 1470 dp):

- The song page: the app bar with the key chip, the section pills, the grid as rounded bars, the tab engraved as the
  app engraves it (`mockup/app-ui.js`), the dock's side panel (instrument, diagrams, tempo), and the scales row, which
  shows the suggestions as the render does. On a phone the dock is two rows under the song.
- The Songs screen: the rail (the bottom bar on a phone), sorted by artist with the English filter on, as the store
  screenshot is, and the library's real covers (`mockup/covers/`, copied from the screenshot cache).
- The visual editor: its app bar, transposition stepper, and Text, Visual, and Preview control, with section heads and
  plain chords. A dragged chord snaps to any letter, with the app's chip under the pointer, and jumps on release.
- The toolbox's sheets, as `CampfireBottomSheet` draws them (640 dp at most, close button, title, and subtitle):
  - Chords: the chord shape grid, every shape for the chord in `GuitarChordTable.kt` (the app's own sheet lists more,
    from its voicing engine), finger numbers in the dots, then the scales that hold the chord. Those are ordered as the
    app's B major sheet shows them for a major chord; for minor and seventh chords the order is the table's, unverified.
  - Scales: the neck to the 12th fret with degrees, the formula, how the scale relates to others, and the chords on each
    step. Steps of three semitones are written "W+H", a guess.
  - Tempo: the stepper with Tap, the beat blocks, and the play button, as the dock's tempo chip opens it.
  - Tuner: the straight meter with its in-tune band, the strings checked off one by one, and the reference pitch.
- Sync, in the editor's chapter: Save, then the app's thin progress bar, and a phone beside the laptop updating its
  open song a few seconds later, as it does through Dropbox. The app shows no "Synced" message, so neither does this.

Round 7 began with a review of round 6 and changed four things:

- **A bug.** The share flow called two elements that round 6 had removed, which threw on every tab change in the last
  chapter and on leaving it, and stopped the tour.
- **A larger device.** On wide windows the device was too small to read. The copy column is now 380 px and the device
  takes the rest, running past the page's 1080 px column to the window's edge (up to 960 px wide for the tablet, 1040 for
  the laptop).
- **The loupe is in the copy.** It sat over the device and hid what it magnified. It is now under each chapter's lead,
  with a curved dotted line to its ring on the device, so the chapter reads as text, then the control, then its bullets.
- **Screens that were still made up now follow the app**, read from its Compose sources:
  - Sharing: the song's overflow menu, "Share or export", then the full "Share song" screen (Link, ChordPro, or PDF;
    "Create link"; the spinner; the QR code with its link, date, "Save QR code", and "Stop sharing").
  - The Groovebox: the Backing screen as a tool beside the rail, with its pinned row (Visual and Text, undo, redo, click,
    Play) and its three parts, Groove (the step grid with the file's own marks), Tempo, and Chart (the bars with repeat
    signs, filling as they play). It is shown on a phone, where it is legible; the app lays it out the same way there.
  - Setlists: the phone screen of the store screenshot, with the set's name in the bar, "Tomorrow" and the running time,
    the note, and numbered cards with covers, keys, tempos, and durations.
  - Imports: the app has no address field, no drop target, and no progress card, so those are gone. A copied address or
    copied text goes in through the + button's "Paste from clipboard"; a web page shows "Reading the page…", then the
    song opens in the editor, unsaved, with the app's snackbar, and Save puts it in the library. A dropped PDF or
    ChordPro file opens as a preview with the "Preview: not in your library yet" card and its Import button. A backup
    runs through the Import screen's progress ("3 of 12 processed") and ends on "12 songs imported · 1 setlist
    imported". The app's review list before a backup's import is skipped.

Still invented: the chords website, the copied text (Scarborough Fair, as no third public domain song is in the app),
the backup's file name, the share link (`SHARE_LINK`), Amazing Grace's cover (the library's is not in the screenshot
cache, so the app icon stands in), the new row lighting up in the library after an import, and the tempo name
"Andante". The magnified controls are the mockup's own, not the app's. On desktop and the web the app answers a pasted
address with a "Copy from your browser" sheet of three steps; the mockup shows the phone's direct read instead, which
the copy should not promise for the web app.

Decided in the reviews of rounds 3 and 4:

- The hero stays as on the live site. Its tablet is the tour's device and slides out of the hero as it scrolls; the
  laptop and phone stay behind and scroll away with it. It keeps the hero's screenshot, with its sheet music and tab,
  until the first chapter, where the screenshot leaves as the app's back navigation would, uncovering the library. The
  device becomes a laptop in the second chapter. No screen fades into another.
- The cue: Setlists, Metronome, Tuner, Chords, Scales, Backing.
- The whole site changes accent per chapter, in the visitor's light or dark scheme; the hero and everything after the
  tour keep Campfire's own colors. No theme chapter.
- **The loupe.** What a chapter lets you try is shown magnified beside the device (or over it where there is no room),
  tied to its place in the app by a ring and a line, and it works: the app's own controls are too small to use there.
  Everything else in the device looks final and does nothing. In the live version the loupe is the page's, driving
  the app through the director.
- Flows that a click would not show well play by themselves: the imports and the share link.
- Sources of songs are small windows beside the device, labelled, so the invented chords site is not mistaken for
  Campfire's own page.

Chapters as of rounds 4 and 5:

1. Bring your songs in, on the tablet: tabs that play one after another (web pages, copied text, PDF and Word, ChordPro, other apps'
   backups), each source a window that goes into the library.
2. Columns that follow your text size: the device becomes a laptop; text size in the loupe, device pills in the copy,
   tap to turn the page.
3. The visual editor: a chord on the wrong word, dragged onto the right syllable in the loupe.
4. A musician's toolbox: tabs for chords (transpose in the loupe), scales (the song's suggested scales), metronome
   (tempo and start), and tuner (reference pitch); the copy changes with the tab.
5. Backing tracks: tabs for the song's grid and the Groovebox, the playhead running across both.
6. Setlists and sharing: tabs for setlists, a link (the share flow ending on a real, scannable QR code in the loupe,
   with "Open the link"), and PDF. The QR code leads to `SHARE_LINK` at the top of the script, a placeholder until a real
   link to Amazing Grace is shared from the app.
7. What else is in it, Get Campfire, and the donation box, abbreviated.

Known rough spots: at phone width the source windows still overlap the library; the wide layout needs about 1200 px of
window to look its best, and between 861 and 1100 px the device is small again; only the dark scheme was checked in
round 7.

## Open questions

- **Small screens.** Round 7 proposes this: under 860 px the device is a frameless window pinned under the header,
  about half the screen tall, showing the app's phone layout at nearly its real size and cut off at the bottom instead of
  shrunk to fit. Only the columns chapter and the PDF use a wider shape, since they are about width. The copy scrolls
  beneath as cards, each with its loupe inside it, and no ring line. To be judged on a real phone, in an in-app browser.
  The earlier options, from most to least ambitious: the device's screen pinned to the top with copy cards
  scrolling beneath (the mockup's approach, which breaks down for laptop-shaped chapters); the same with every chapter
  shown in the phone layout and no morphing; or a simpler page of posters or short clips per chapter with one "Try it in
  your browser" link to `/app`. Most visitors arrive from Facebook, WhatsApp, Instagram, and Reddit, on phones, often in
  in-app browsers, so this is the common case and not the edge case.
- **Whether a phone ever loads the live app** on the home page, or only on a tap.
- **Sound.** Whether a click on the page's own Play button unlocks audio inside the iframe in Safari; otherwise Play is
  pressed inside the device.
- **Languages.** The page exists in 15 languages; the demo would follow the page's language, and posters are needed
  per language as screenshots are today.

## Feasibility, from reading the app's repository

- The deployed web build is 19.3 MB of app wasm, 7.4 MB of Skia wasm, and 1 MB of JavaScript: about 8.5 MB gzipped
  before fonts and strings. It needs Wasm GC and WebGL 2.
- A slimmer special build would save little. The `feature-*` modules are about 44k of roughly 270k lines, the demo needs
  the largest of them, and Compose and Skia stay. A guess is 8.5 MB down to about 6 MB, for a refactor that has to cut
  `:presentation:shell`'s dependency on every feature and the cycles inside `:presentation:state`.
- So: **the same binary in a demo mode**, chosen at start as the screen tour is (`globalThis.campfireScreenTour`), on a
  `demo.html` beside `index.html` in the same distribution. A home page visit then also warms the cache for `/app`.
- It has to be an iframe: `CampfireWebApp` installs page-wide key listeners, `beforeunload`, history writes, and
  favicon and theme-color effects, and `#app` sets `touch-action: none`.
- The iframe shares the origin with `/app`, so demo mode must not take the `campfire-library` Web Lock, write to OPFS
  or local storage, register the service worker, or ask `daily/build.json` (it would be counted as a browser).
- Already there to build on: `loadOfflineDefinitions`, `InMemoryFileStorage` (in `commonTest` today), `BrowserRoutes`
  (every screen has an address), `ScreenTourDriver`, and the `drive` blocks of `Shot.kt` and `Promo.kt`.
- **The web build cannot read a page from its address** (no web view), so chapter 1 would be a scripted sequence in
  demo mode, not the real import.

## Plan, with stand-ins

1. Agree on round 6's design, chapter by chapter, and on one English sample of the copy.
2. Settle the small-screen layout (see Open questions); the stand-ins are HTML, so they can lay out for a phone.
3. Move the walkthrough from `mockup/` into the home page: its styles into `site.css`, its script into `assets/`, and
   `extract.py` and `engrave.js` beside the root `engrave.js`, writing into `assets/`. `stamp.py` then stamps the new
   files as it does the others.
4. Translate: the copy through `localize.py`, and the app's words in the screens from its `strings.xml` in each
   language, extracted the same way (the README's rule for UI names). The stand-ins then show each language without
   new screenshots.
5. A real link to Amazing Grace shared from the app, for the QR code.
6. Compare each stand-in against `:tools:screenshots` renders of the same state, which the app's release already
   produces, and adjust what drifted.

## Rough plan, for the embedded app (not pursued)

### Before anything else

1. Settle the small-screen layout in the mockup.
2. Spike: load the app in an iframe on a local server with a hacked flag and measure cold load, memory, and behavior in
   in-app browsers on a mid-range phone, and check the audio question. This decides whether the live device is built,
   and for which screens.

### In the app's repository

3. Demo definitions in `:app:di`: in-memory file storage, preferences, and secrets, the offline definitions, and a
   seeded library with Amazing Grace, its backing, and a setlist. Public domain songs only.
4. An embedded variant of the web shell without history, page-wide shortcuts, `beforeunload`, favicon, and theme-color
   effects, and a `demo.html` that skips the lock, the service worker, and the build checks.
5. A director in `:presentation:shell`: named stops in common code beside `ScreenTourStops`, routes for navigation plus
   a few commands (transpose, text size, theme, play, and the scripted import of chapter 1), exposed by `:app:web` over
   `postMessage`, with events back (ready, theme changed).
6. `:tools:screenshots` renders a poster per stop, device, scheme, and language from the same stop definitions.
7. A slim build only if the spike's numbers demand it.

### In this repository

8. The stage: the sticky device, chapters, posters first, and the live app replacing a poster once loaded. Desktop
   loads when idle; phones as decided above.
9. The fake chords site as HTML in the page, laid over the device for chapter 1.
10. Copy for every chapter in the site's style, then the translations through `localize.py`, one English sample agreed
    first.
11. The fallback where the app cannot run (no Wasm GC or WebGL 2, Save-Data, reduced motion): posters only.
