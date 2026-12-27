# Campfire website

The source of [campfire-songbook.com](https://campfire-songbook.com), the website of
[Campfire](https://github.com/pandulapeter/campfire), a free and open-source songbook app for lyrics and chords.

The site introduces the app, links to it on every platform, and hosts its [support](https://campfire-songbook.com/support/)
page and [privacy policy](https://campfire-songbook.com/privacy/).

## How it's built

Plain HTML and CSS served by GitHub Pages straight from the root of `main`, with no build step and no dependencies.

```
index.html            the home page: the hero, then a tour in which a device beside the text shows the app as each chapter describes it, then the rest of the features and the downloads
support/index.html    support: the list of guides, how to get in touch, and frequently asked questions
support/add-songs/index.html       a guide to one task: add a song from a website or a text file
support/chord-sheet/index.html     a guide to one task: make a chord sheet and print it
support/change-key/index.html      a guide to one task: change a song's key, with or without a capo
support/hands-free/index.html      a guide to one task: scroll a song hands-free
support/practice-track/index.html  a guide to one task: add a backing track to a song
support/draw-on-song/index.html    a guide to one task: draw on a song
support/second-screen/index.html   a guide to one task: show the lyrics to an audience on another screen
support/share-setlist/index.html   a guide to one task: make a setlist and send it to your band
support/sync-devices/index.html    a guide to one task: keep the same songbook on every device
support/backing-tracks/index.html  how backing tracks work: sections, grids, and styles
support/backing-format/index.html  the reference of the backing format, the app's x_campfire_ directives, written from documentation/BACKING_FORMAT.md in the app's repository
support/song-format/index.html     what a song file looks like, with links to the ChordPro and ABC references
privacy/index.html    the privacy policy
cs/ de/ el/ es/ fa/ fr/ he/ hu/ it/ nl/ pl/ pt/ ro/ sk/ uk/  the pages above in each of the other languages, written by localize.py, see Languages
i18n/                 the translations of the English pages' texts, one file per language
tests/                the tests, see Testing
404.html              the page GitHub Pages serves for an address that does not exist
assets/tour.css       the tour's styles, on top of site.css
assets/tour.js        the tour: the device, its chapters and tabs, the television beside it, and the controls that drive it. The screens in the device are HTML stand-ins of the app, not the app
assets/tour-ui.js     the app's icons, chord diagrams, and tablature as the stand-ins draw them
assets/tour-data.js   what the stand-ins show of the app (colors, songs, backing styles, chord shapes, scales, icons), written by tour-extract.py from the app's repository: only the icons the tour's scripts name and the colors its chapters are in
assets/tour-words.js  the app's own words in the stand-ins, written by tour-extract.py from the app's strings, those of the other languages in assets/<language>/tour-words.js, see Languages
assets/tour-staves.js the staves of the tour's song at every transposition and for each width of column, written by tour-engrave.js, see The tour's sheet music
assets/sound/         the tour's backing loops (AAC) and the metronome's accented and plain click (WAV), written by tour-sound.sh
assets/covers/        the covers of the songs in the tour's library, copied by tour-extract.py at the size they are drawn at, which removes the ones no list shows any more
tour-extract.py       copies the tour's data and words out of the app's repository: python3 tour-extract.py [../Campfire], then node tour-engrave.js
tour-engrave.js       engraves the tour's sheet music with the app's abc2svg, see The tour's sheet music
tour-sound.sh         renders the tour's backing and click with the app's own engine into assets/sound/, see The tour's sound
tour-sound/           the two Kotlin files tour-sound.sh runs inside a worktree of the app's repository
s/index.html          the landing page of a shared song or setlist link, see Shared links
shared/               the zips the site offers everyone itself, see Shared links
shared.json           the short address of each of those zips and the long link it leads to, see Shared links
share.py              writes the page of every short address in shared.json, such as christmas/index.html
.well-known/          assetlinks.json and apple-app-site-association, which let the Android and iOS apps open those links
assets/site.css       the one stylesheet every page shares
assets/home.js        the placeholder of a hero screenshot that is missing, and the versions of the download section
assets/fonts/         Inter and JetBrains Mono, the app's own files with the Hebrew and Arabic scripts merged into them, as WOFF2 cut down to Latin, Cyrillic, Greek, Hebrew, and Arabic, and abc2svg's music font, with their licenses
assets/screenshots/   the screenshots of the hero's three devices, of the Backing screen, and of each guide for the help pages, in a light and a dark version, and the page of the tour's PDF export, those of the other languages in a folder per language
assets/icon.svg       the app icon, for the header and the browser tab
assets/paper-*.webp   the faint grain of paper on the home page's hero, a seamless tile for the light and one for the dark version
assets/peter.webp     the photo of the author in the donation card, cropped square to 480 × 480
assets/icon-192.png   the Play Store icon (`app/android/appIcon.png` in the app's repository), for home screens
assets/demo-cover.png the cover of the app's demo songs, a copy of `app/android/appIcon.png` in the app's repository
latest/versions.json  the version each channel serves, shown under its button in the download section, written by a workflow in the app's repository, see Versions
CNAME                 the custom domain, managed by GitHub Pages
robots.txt            points search engines to the sitemap
llms.txt              a plain-text summary of the app and its links, for AI assistants (llmstxt.org)
sitemap.xml           the pages search engines should list: the home page, support and its help pages, and privacy, in every language, written by localize.py
localize.py           writes the pages of the other languages from the English ones and their translations, see Languages
stamp.py              runs localize.py, marks the links to every file in assets/ with the file's hash, and writes the support pages' FAQ for search engines, see Publishing
.githooks/pre-commit  runs stamp.py before every commit
```

The design follows the app: the colors are those of its default theme (`CampfireColorScheme.kt` in the app's repository),
in a light and a dark version that follow the visitor's system setting, as the app does.

The fonts are made from the app's TTF files (in `composeResources/font` of its repository) with
[fontTools](https://github.com/fonttools/fonttools) (`pip install fonttools brotli`), keeping Latin (with Romanian's
Ș, ș, Ț, and ț), punctuation, arrows, the ⌘, ■, and ▶ of keys and buttons, and the ♭ ♮ ♯ signs chords are shown with:

```
pyftsubset inter_regular.ttf --unicodes="U+0000-017F,U+0218-021B,U+2000-206F,U+20AC,U+2122,U+2190-21FF,U+2212,U+2318,U+25A0,U+25B6,U+266D-266F" \
    --layout-features='*' --flavor=woff2 --output-file=inter_regular.woff2
```

Cyrillic, which Inter and JetBrains Mono both have, is cut from the same TTF files into faces of its own (`*_cyrillic.woff2`),
declared under the same family names with the same ranges as their `unicode-range`, so only a page with Cyrillic in it
(Ukrainian's) downloads them:

```
pyftsubset inter_regular.ttf --unicodes="U+0400-04FF,U+2116" --layout-features='*' --flavor=woff2 \
    --output-file=inter_regular_cyrillic.woff2
```

Greek is cut the same way into `*_greek.woff2`. Neither font has the accented letters of old Greek (U+1F00-1FFF), which the
modern language does without:

```
pyftsubset inter_regular.ttf --unicodes="U+0370-03FF" --layout-features='*' --flavor=woff2 \
    --output-file=inter_regular_greek.woff2
```

Hebrew and the Arabic script, which Persian is written in, come from the same files: the app merges Noto Sans Hebrew's
and Vazirmatn's letters into its Inter and JetBrains Mono (`tools/fonts/script_faces.py` in its repository). They are cut
the same way into `*_hebrew.woff2` and `*_arabic.woff2`, the latter with the zero-width joiners Persian spells words with:

```
pyftsubset inter_regular.ttf --unicodes="U+0590-05FF,U+FB1D-FB4F" --layout-features='*' --flavor=woff2 \
    --output-file=inter_regular_hebrew.woff2
pyftsubset inter_regular.ttf --unicodes="U+0600-06FF,U+200C-200D,U+FB50-FDFF,U+FE70-FEFC" --layout-features='*' \
    --flavor=woff2 --output-file=inter_regular_arabic.woff2
```

The same is done for `inter_medium`, `inter_bold`, `jetbrains_mono_regular`, and `jetbrains_mono_bold`. The cuts are made
again whenever the app's files change, so that the site is always set in the fonts of the app. Text waits for them rather
than show in a font of the system first (`font-display: block`), so each page preloads the ones it opens with, and
`localize.py` adds those of the language's own script (its `SCRIPTS`). A sign none of them has is drawn, never typed. Only
the tour's made-up chords website and PDF are in other fonts, as things from outside the app.

Every visitor is offered two versions first: on Android, iOS, and iPadOS the app from the store, then the web app; on
Windows, macOS, and Linux the web app, then the app for that system. A short script in the head of `index.html`, `privacy/`,
and `support/` and its help pages names the system, the stylesheet swaps the buttons marked `for-desktop` for those marked `for-mobile`, and
every link marked `data-native` is pointed at the system's own version (and renamed after it when also marked
`data-native-label`); the store links appear in each of those scripts. The list of every platform follows in the download
section.

The home page draws the device frames around its screenshots in CSS, so the screenshots are taken without frames. They
are rendered by the app's own screenshot tool (`tools/screenshots` in its repository, the set in `Website.kt`), which
its `website-screenshots` skill copies here: `laptop-setlists`, `tablet-song`, and `phone-songs` for the hero, and
`page-export` for the tour's Print to PDF tab: the first page of the PDF alone (800 pixels wide, with no theme in its
name, being white in both), which the tour's own Share song screen shows in its preview. The song files page
under `support/` shows `tablet-song` too. Each is saved as WebP and named `<device>-<screen>-<theme>.webp`: the device is `laptop` (1200 × 753), `tablet` (1200 × 900, an iPad held
sideways), `phone` (450 × 978, an iPhone), or `guide` (720 × 1080, a small phone screen with no frame, see [Guides](#guides)), about as wide as the page ever draws them on a 2x screen, and the theme
`light` or `dark`. A hero screenshot that is missing keeps its place, striped and named after the file it waits for.
The screenshots of the other languages are in `assets/screenshots/<language>/` under the same names. One that is not
there is shown in English, which is how a screenshot with nothing translated in it is kept: once. `og-image.jpg`
(1200 × 630) is the preview image for links shared on social media.

Every screen of the tour is HTML that `tour.js` lays out as the app does, from what `tour-extract.py` copies out
of the app's repository, so it is transposed, resized, and played in the page. Only a window 1200 pixels wide and up, worked with a mouse, shows
the app on the device each chapter is about. Anywhere else (phones, foldables, tablets, and small windows) the screen is the app as it
would look on the visitor's own screen, a CSS pixel for each of the app's dp, with its navigation, columns, and dock
as the app lays them out there, scaled down whole to fit, small text and all. Beside the text it is in the frame of the
hero's tablet, which comes down the page to it. On a window narrower than 861 pixels or
shorter than 501, each chapter shows that screen under its heading, without a frame, at most half the window tall, and an upright
screen is shown held sideways, so that it fills the column's width and leaves room for its text. The song
screen's dock follows the app's rules for that window (`DockLayout.kt`): a side panel 840 dp wide and up, else rows
under the song, one row of chord chips under 480 dp tall and in an import preview. The other rules it follows are the
app's as well, each by the window's size in dp and never by the kind of device: a navigation bar under 600 dp wide and
a rail from there, the tools behind one Tools item on the bar and on a rail under 488 dp tall, where the tools' button
group stands at the foot of the Backing screen; the song's page in columns of 384 to 560 dp, centered, a song that
fits one page keeping its sections whole; sheets up to the window's height, the tuner's compact under 480 dp; and the
share screen's options beside its preview from 520 dp. A grid is drawn a row for each line it was written in. The backing and the metronome are heard
only once a play button is pressed, and stop when their chapter or tab is left, or the page goes out of sight; what they play is the app's own sound, see
The tour's sound. The strokes of the Drawing tab are the visitor's own: `tour.js` keeps each on
its words, as the app does, in the line beside the device and in the song on it, and nothing of them leaves the page. The
Audience screen tab sets the words of the page on the device on a television, by the app's own rules
(`FitAudiencePage.kt`). Run `tour-extract.py` and then
`tour-engrave.js` after the app changes what the tour shows. The extractor stops if the tour's scripts name a string
the app no longer has. `?ch=4&tab=scales` opens the page on a chapter (1 to 6) and one of its tabs, for looking at one.

## Versions

Each button of the home page's download section shows the version its channel serves, from `latest/versions.json`:

```
{"android": {"version": "5.8.1"}, "ios": {"version": "5.8.1"}, "macos": {"version": "5.8.1"}, "windows": {"version": "5.8.1"}, "linux": {"version": "5.8.1"}, "web": {"version": "5.8.1"}}
```

A scheduled workflow in the app's repository asks each store, GitHub, and the web app's deployment what they serve and
writes the file, which must keep this shape. A channel it could not check is left out, and its button then shows no
version at all, never a stale or guessed one.

Each button is a link marked `data-platform` (`android`, `ios`, `web`, `windows`, `macos`, or `linux`) holding
`<small class="version"><span>Version</span> <bdi dir="ltr" translate="no"></bdi></small>`. The label is translated as a
text of its own and the number is never part of a translation, so a new version needs no new translation, and the number
reads from the left on the Hebrew and Persian pages too. `home.js` fetches `/latest/versions.json` once as the page loads, asking past
the browser's cache (GitHub Pages and Cloudflare still keep it for about 10 minutes), fills in each button's number, and
fades its line in. A channel the file does not name, or a file that does not arrive, leaves that line hidden. The line
keeps its room while hidden, so the buttons never change size; without JavaScript no version shows.

The same workflow also writes files under `latest/<platform>/` (`latest/android/5.8.1.json`, …), which the apps ask for at most
once a day to learn whether they are current. Each holds the version to offer and the oldest operating system it
installs on (`{"version": "6.4.0", "minimumOs": "16.0"}`, no `minimumOs` for Linux), which an app compares with its own
before offering it. A version whose operating systems the newest one no longer supports is told of the last release that
still does. Those requests, with the web app's first check of each day for its current
build, are counted, in daily totals, as the devices using the app. The site must never ask for
any of them: `/latest/versions.json` is the only file under `latest/` it may request.

## The Christmas band

The band under the hero (`#christmas-band`) offers the Christmas setlist. It is hidden in the page, and a line of script
right after it shows it from December 1 to 27, before the page is first drawn, so that nothing moves. Its words stay on
the side of the tour's copy, so that the device coming down from the hero only ever crosses its painting. The painting, Viggo
Johansen's Glade jul, is in the public domain and is the cover of Silent Night in the setlist. It is brightened, and cut
twice: a wide strip for larger screens (`assets/christmas-tree-wide.webp`), and most of it for phones
(`assets/christmas-tree.webp`).

## The tour's sheet music

The tour's song, Amazing Grace, has its tune as sheet music in ABC notation. abc2svg runs only in the app, so
`tour-engrave.js` engraves the staves once for every transposition the tour offers and for five widths of column, in
units of the text size as the app engraves them (a wide column has more measures in a system, a larger text fewer),
with the abc2svg of the app's repository and the header lines the app puts in front of a tune (`AbcRendererImpl.kt`),
into `assets/tour-staves.js`. `tour.js` fills the song's column with the one nearest to its width, and names its chord
symbols in the notation chosen. Run it after `tour-extract.py`, with the app's repository next to this one or named:

```
node tour-engrave.js ../Campfire
```

The staves draw their music symbols in abc2svg's music font, which `site.css` loads from
`assets/fonts/abc2svg_music.woff2`, cut down to the symbols `tour-engrave.js` lists when it is done. Should that list
change, cut the font again from the one inside `abc2svg-1.js` (the base64 TrueType font of its `@font-face`):

```
pyftsubset abc2svg.ttf --unicodes="U+E050,U+E062,U+E083,U+E084,U+E0A3,U+E0A4,U+E1E7,U+E260,U+E262" --flavor=woff2 \
    --output-file=abc2svg_music.woff2
```

## The tour's sound

The backing chapter plays what the app plays for Amazing Grace's intro grid, and the metronome sounds the app's click.
Neither is synthesized in the page: `tour-sound.sh` makes the app do it, in a temporary worktree of its repository's
HEAD (never its own checkout), with the app's repository next to this one or named:

```
./tour-sound.sh ../Campfire
```

`tour-sound/TourBackingExport.kt` runs in `presentation/music`: the song, with its own style (Arpeggio Pad, from the owner's library, kept in
`tour-sound/arpeggio-pad.cho` and listed first, so the tour plays it unless another is picked) and then each 3/4 built-in
style (Waltz and Waltz ballad) as its own, is played through `SongBackingPlayback`, as the song page's play button does, at the 12 transpositions
from −5 to +6, and the backing it arranges is written out as text. `tour-sound/TourSoundRender.kt` runs in
`libs/metronome/implementation`, whose engine is internal to that module: it plays each through `MetronomeEngine` into a
`FakeAudioOutput`, as the engine's tests do, and keeps the second pass of the loop with a second either side of it,
and renders the click's accented and plain beats at 30 BPM. The loops are encoded as AAC with `afconvert` (macOS), about
200 KB each; the clicks stay WAV, a fifth of a second each. The renders are the same every time.

`tour.js` fetches only what is pressed: the loop of the style and transposition on screen, played from its padding's end
and looped over exactly its 16 bars, the verse's chords, so it repeats seamlessly whatever delay the decoder adds; a transposition outside
the 12 uses the one an octave away. The playhead starts once the loop has arrived. The click is scheduled on the audio
clock at the metronome's tempo, its first beat accented. Edits to the Groovebox's steps are drawn but not heard. Run
`tour-sound.sh` again after the app changes how its backing or click sounds, or the tour's song or styles.

## Shared links

The app shares a song or setlist as `https://campfire-songbook.com/s/#<payload>`, where the payload names a zip in the
sharer's Dropbox or Google Drive (`ShareLinks.kt` in the app's repository holds the grammar: version 1 for Dropbox,
version 2, `2.gdrive.…`, for Google Drive and `2.site.…` for a file of this site, and any other version or service read as a later version's). The payload sits in the fragment, so it
never reaches this site's server or a messenger's link preview, which see only the page's Open Graph text.

`s/index.html` reads the fragment with a hand copy of the app's regex, which must stay in step with `ShareLinks.kt`, and
fetches nothing. It shows the title as text and offers the ways to open the link on the visitor's system, in the
language picked in the site's picker or else the first of the browser's languages the site has, with its texts for
every language in the page. Two cards come first, in the order the rest of the site uses: the app at
`campfire://s/<payload>` (on Android an `intent://` address that falls back to Play with the link in the install
referrer; in the browser inside another app that address is the `https` form with the payload after a `#` of its own, since Facebook adds `?fbclid=…` to it, which the app takes before a fragment but not in a `campfire://` payload) and the web app at `/app/#<payload>`. A line under them links to the system's store listing (on iOS and iPadOS
copying the link first, for the app's first launch), then come the file's direct download and a link to the home page. A Google Drive file is downloaded with an API key,
`googleDriveKey` in the page: the "Campfire Links" project's "Campfire website links", which Google accepts only for the
Drive API and from `https://campfire-songbook.com/*` (the browser's referrer), so a copy of it works nowhere else.
It never tries to tell whether the app is installed: the store line is there for when nothing happened. Its few styles
of its own are in the page.

### Zips the site offers itself

A setlist or song the site offers everyone has one name, used everywhere: lowercase letters, digits, and hyphens, such as
`christmas`. To add one:

1. Put the zip in `shared/<name>.zip`, laid out as the app's own shared copy: the songs and the setlist's JSON at its
   root, the pictures under `images/`. A setlist offered year after year is dated without a year (`"date": "--12-24"`),
   which the app reads as the next such day, so neither the zip nor its name ever needs a new year.
2. Add `<name>` to `shared.json` with its `link`, `https://campfire-songbook.com/s/#2.site.<song or setlist>.<name>.<percent-encoded title>`,
   and a `description` for link previews. An `image` is optional: the `file` in `assets/` (a 1200 × 630 JPG) and its `alt`
   text. Without one the preview shows `og-image.jpg`. The image of `christmas` has Harald Sohlberg's Winter Night in the
   Mountains, in the public domain, behind the setlist, as the app's promo video does.
3. Commit. `stamp.py` runs `share.py`, which checks the link and writes the page of the short address,
   `campfire-songbook.com/<name>/`. Removing an entry removes its page.

Replacing the zip under the same name updates it: the app offers those who imported it before to replace their copy. Apps
before 6.1.0 ask for an update when they open such a link. The short address stays outside `/s/`, which the installed apps
open themselves: they would find no link in it, so it opens in the browser and leads to the landing page.

With the app installed, Android and iOS open these links themselves, which `.well-known/` allows: `assetlinks.json`
names the Android package and the SHA-256 of the certificate Play installs it with, and `apple-app-site-association`
the team and bundle ID. Both must be live before an app release that relies on them; Apple fetches its file through its
own CDN and keeps it for a day or more.

## Guides

A guide under `support/` helps with one task and is made to be skimmed: a picture of the app beside two to four steps of
one line each, with the names of the app's buttons, and one tip (`.quick`). The picture takes the place of words, so
there are no introductions, edge cases, theory, or general advice. It speaks of released features only.

The pictures are `guide-<guide>-<theme>.webp`, one a guide, in every language. The app's screenshot tool takes them
(`GuideShots.kt`), pressing the buttons by their names in the app, so that a step the app no longer has fails the render.
A release that retakes the screenshots retakes them too. A changed step is changed in both places, and a new guide needs
its shot there, or that release's commit to the site removes its picture. A guide with no picture is laid out as its
steps alone, and takes the picture beside them as soon as its `.quick` has a `<picture>`.

## Languages

The site is in English, German, Spanish, Persian, French, Hebrew, Hungarian, Italian, Romanian, Portuguese, Polish, Czech, Slovak, Ukrainian, Dutch, and Greek, the languages of the app. The English
pages are at the root and are the only ones edited by hand; `localize.py` writes the others into `cs/`, `de/`, `el/`, `es/`, `fa/`, `fr/`,
`he/`, `hu/`, `it/`, `nl/`, `pl/`, `pt/`, `ro/`, `sk/`, and `uk/` from them. Every text of an English page, as its HTML has it (a link or an emphasis inside a
sentence included), is looked up in `i18n/<language>.json` and replaced by its translation, which keeps the same tags in
whatever order the language needs. Elements marked `translate="no"` (the brand) are left as they are. Links between the pages stay within the language, and a file in `assets/` is swapped for the one of the same
name in a folder named after the language beside it, where there is one: the screenshots taken in each language, the
app's words in the tour (`assets/<language>/tour-words.js`), and `assets/<language>/og-image.jpg` should a language get
its own link preview.

The tour speaks in two voices. What the app itself says in the device (its tabs, buttons, and section names) comes from
the app's `strings.xml` in each language, through `tour-words.js`, so it always matches the app. What the page adds
around the device (the labels of the controls beside it, the names of the import sources) is in the `tour-words`
template at the end of `index.html`, where `localize.py` translates it with the rest of the page; `tour.js` reads the
words by name and fills in what stands in braces (`Written in {key}`). No text a visitor reads is written in `tour.js`.
The songs are in English on every page.

A text with no translation stops the script, and with it the commit, listing what is missing, so a page never goes out
half translated: change an English text and its fifteen translations together. `python3 localize.py --check hu` checks one
language without writing anything, and a translation no page uses any more is reported. The UI names the pages mention
(*Settings → Features*) are the app's own, from its `strings.xml` in each language.

`localize.py` also writes each page's language picker (a list of links to the same page in every language, in the
header on screens wider than 860 pixels, where it fits beside the longer languages' links and buttons, and as a row in
the footer on every screen), the addresses of its other languages for search engines (`hreflang`), the list of languages in the script at the top of its head, its `og:locale`, and `sitemap.xml`.
The English pages are also those of every other language: a short script at the top of each page's head sends a visitor
who lands on one to the same page in the first of their browser's languages the site has, unless they picked a language
in the picker, which is remembered in the browser. A page in another language never sends anyone elsewhere, so a link to
it always opens in the language it names. The 404 page and the landing page of shared links choose their language in
the browser the same way.

Hebrew and Persian are written from the right. `localize.py` marks the pages of every language in its `RIGHT_TO_LEFT` with
`dir="rtl"`, and the 404 page and the landing page of shared links set it in the browser. The stylesheet lays the pages
out in logical properties (`inset-inline-start`, `margin-inline-end`, …), so such a page is the mirror image of the
others; the few things that differ beyond that are marked `[dir="rtl"]` in it: the arrows that point the way the page
reads, and file names and folders in a sentence, which keep their own direction. The tour's songs are in English, so
its sheets read from the left on every page, as the app lays out a song in its own language's direction. An English word next to another across a sentence break (*Péter. Campfire*) is read as one
run from the left, so a sentence in either never starts with one right after another ends with one.

To add a language, add it to `LANGUAGES` in `localize.py` (and to `RIGHT_TO_LEFT` if it is written from the right), to
`languages` in `.githooks/pre-commit`, and to the texts of `404.html` and `s/index.html`; then start its file from
`python3 localize.py --keys`.

## Running it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Any other static file server works too.

## Testing

`tests/` opens the site in real browsers with [Playwright](https://playwright.dev). In the tour, every chapter and tab has
to show its device whole and in the middle of its place, on phones, unfolded phones, tablets, and desktops. Every page in
every language has to fit the window, load without an error, and be in the app's fonts, and the home page may not jump
about as it loads and scrolls.

```
cd tests
npm ci
npx playwright install chromium
npm test
```

That runs one Chromium at a time, for a few minutes. GitHub runs the same on every push to `main` and every pull request
(`.github/workflows/tests.yml`), in WebKit, the engine of Safari, as well, and checks that `stamp.py` was run. The site is
published whether or not the tests pass, so a failure means that what is live may need a fix.

## Publishing

Every push to `main` is published by GitHub Pages within a minute or two.

Browsers keep the files in `assets/` for up to 4 hours (Cloudflare's browser cache setting), but the pages for only 10
minutes, so a changed screenshot or stylesheet could reach visitors long after the pages that link it. Every link to a
file in `assets/` ends in `?v=` and the start of the file's hash, which `stamp.py` writes. Every page linking a changed
file asks for it anew within 10 minutes, while the files that did not change stay cached.

`stamp.py` first writes the pages of the other languages with `localize.py`, then marks the links of every page. It also
writes the questions and answers under *Common questions* on each support page into the structured data
(FAQPage JSON-LD) in that page's head, so edit the visible text only and let it follow.

The pre-commit hook in `.githooks/` runs `stamp.py` and stages the pages it updates. Git runs it once a clone is told
where it is:

```
git config core.hooksPath .githooks
```

## Credits

The store badges are copies of the ones in `documentation/images` in the app's repository. Inter, JetBrains Mono, Noto Sans Hebrew, Vazirmatn, and abc2svg's
music font are licensed under the SIL Open Font License 1.1, included next to them. The name Campfire and the app icon belong to
[Péter Pandula](https://pandulapeter.com), as described in the app's repository.
