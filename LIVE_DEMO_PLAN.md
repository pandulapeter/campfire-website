# Live demo home page: handover and rough plan

Status on 2026-12-09: concept agreed in principle, three rounds of a static mockup made (round 3 awaiting review), no
code changed in either repository. This file is a working note, not part of the site; delete it once the work is done or moved elsewhere.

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

## The mockup

`mockup/index.html` (round 3), `mockup/index-v2.html` (round 2), and `mockup/index-v1.html` (round 1), on this branch
(`live-demo-plan`) only, so that neither they nor this file are published with `main`. `mockup/assets` is a symlink to
`assets/`. Serve the repository locally (`python3 -m http.server`) and open `/mockup/`. `?ch=N` (1 to 6) opens it at a
chapter; `&play=1`, `&sheet=scales|metronome|tuner`, and `&share=link|pdf` set its state.

Everything in the device is faked: the song view and its sheets, the setlist, the share flow, the link page, the chords
site, and the Groovebox are HTML stand-ins; the PDF export is a screenshot of another song; playback is silent. The
Backing copy was written from `documentation/plans/backing-track.md` in the app's repository and has not been reviewed.

Round 3, from the review of round 2:

- The live site's hero comes back with its three devices. Scrolling, the laptop moves and grows into the tour's device
  while the tablet and phone fall away, and its setlists screenshot fades into the chords site.
- The cue drops Songs and brings back Scales: Setlists, Metronome, Tuner, Chords, Scales, Backing.
- The whole site changes accent per chapter (Teal, Blue, Orange, Green, Pink, Red), gliding between them, in the
  visitor's light or dark scheme; the hero and everything after the tour keep Campfire's own colors. The theme chapter is
  gone; "Light, dark, or sepia" is one line in "What else is in it".
- Only what a chapter shows can be touched inside the device; everything else looks final and does nothing. This is the
  model for the live app's demo mode: the director allows a few targets per stop.

Chapters as of round 3:

1. From a web page: plays by itself while in view, and starts over. Popups arrive, the address is copied, Campfire's
   import bar rises with it pasted, the clutter falls away, and the song is left. Three numbered steps follow along.
2. Columns that follow your text size: text size and device pills; tap the song to turn the page.
3. Chords, scales, metronome, and tuner: transpose, and a sheet over the song for each. Chord diagrams follow the
   transposition; tap a chord, the key, or the dock in the device.
4. Backing tracks: Play lights the bars of the song's own grid.
5. The Groovebox: the device widens, the step grid and chord lane come in; steps can be toggled.
6. Setlists and sharing: Setlist, Share as a link (plays by itself: share sheet, QR code and link, the link page on the
   other phone), and Print to PDF.
7. What else is in it, Get Campfire, and the donation box, abbreviated.

Known rough spots: the fake site and the laptop song view are barely readable at phone width, and the hero morph is off
below 861px, where the hero stays as it is.

## Open questions

- **Small screens.** Options, from most to least ambitious: the device's screen pinned to the top with copy cards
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

## Rough plan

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
