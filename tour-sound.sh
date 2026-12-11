#!/usr/bin/env bash
# Renders the tour's sounds with the app's own engine into assets/sound/: the backing of Amazing Grace's intro in its
# own groove (tour-sound/arpeggio-pad.cho) and each 3/4 built-in one at every transposition the tour plays, and the metronome's click. Run it with the app's repository next to
# this one or named: ./tour-sound.sh [../Campfire]. It needs macOS (afconvert) and the app's Gradle setup.
#
# The two Kotlin files in tour-sound/ are put into a worktree of the app's HEAD, never its own checkout, and the worktree
# is removed afterwards: TourBackingExport has the app arrange the backing (presentation/music), and TourSoundRender
# synthesizes it (libs/metronome, whose engine is internal to that module).
set -euo pipefail

HERE="$(cd "$(dirname "$0")" && pwd)"
APP="$(cd "${1:-$HERE/../Campfire}" && pwd)"
WORK="$(mktemp -d)/campfire"
OUT="$HERE/assets/sound"

git -C "$APP" worktree add --detach "$WORK" HEAD >/dev/null
trap 'git -C "$APP" worktree remove --force "$WORK"' EXIT
[ -f "$APP/local.properties" ] && cp "$APP/local.properties" "$WORK/"
mkdir -p "$WORK/presentation/music/build/tour-grooves" && cp "$HERE"/tour-sound/*.cho "$WORK/presentation/music/build/tour-grooves/"
cp "$HERE/tour-sound/TourBackingExport.kt" "$WORK/presentation/music/src/desktopTest/kotlin/com/pandulapeter/campfire/presentation/ui/backing/"
mkdir -p "$WORK/libs/metronome/implementation/src/desktopTest/kotlin/com/pandulapeter/campfire/metronome/implementation"
cp "$HERE/tour-sound/TourSoundRender.kt" "$WORK/libs/metronome/implementation/src/desktopTest/kotlin/com/pandulapeter/campfire/metronome/implementation/"

# --rerun: the build cache would otherwise restore an earlier run's result without writing a file.
(cd "$WORK" && ./gradlew :presentation:music:desktopTest --tests '*TourBackingExport*' --rerun -q && ./gradlew :libs:metronome:implementation:desktopTest --tests '*TourSoundRender*' --rerun -q)

RENDERED="$WORK/libs/metronome/implementation/build/tour-sound"
ls "$RENDERED"/arpeggio-pad*.wav "$RENDERED"/waltz*.wav "$RENDERED"/click.wav >/dev/null
rm -rf "$OUT" && mkdir -p "$OUT"
# The loops as AAC; the clicks, a fifth of a second each, as they are.
for wav in "$RENDERED"/arpeggio-pad*.wav "$RENDERED"/waltz*.wav; do
	name="$(basename "$wav" .wav)"
	afconvert -f m4af -d aac -b 80000 "$wav" "$OUT/$name.m4a"
done
for wav in "$RENDERED"/click*.wav; do
	python3 -I -c 'import sys, wave
r = wave.open(sys.argv[1]); frames = r.readframes(int(0.2 * r.getframerate()))
w = wave.open(sys.argv[2], "wb"); w.setparams(r.getparams()); w.writeframes(frames); w.close()' "$wav" "$OUT/$(basename "$wav")"
done
ls "$OUT"
