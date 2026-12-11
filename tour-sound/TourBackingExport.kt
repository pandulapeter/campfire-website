package com.pandulapeter.campfire.presentation.ui.backing

import com.pandulapeter.campfire.data.model.preferences.BackingMixer
import com.pandulapeter.campfire.metronome.api.model.MetronomePattern
import com.pandulapeter.campfire.presentation.ui.metronome.RecordingMetronome
import com.pandulapeter.campfire.presentation.ui.playing.EffectiveCapo
import com.pandulapeter.campfire.presentation.ui.playing.EffectiveTempo
import com.pandulapeter.campfire.presentation.ui.playing.SongPlayback
import com.pandulapeter.campfire.presentation.ui.playing.testPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.test.UnconfinedTestDispatcher
import kotlinx.coroutines.test.runTest
import java.io.File
import kotlin.test.Test

/**
 * Not a test: writes the backing the app arranges for the website's tour (Amazing Grace's intro grid in its own groove and each 3/4 built-in one,
 * at every transposition the tour offers) as text, for TourSoundRender in libs/metronome to synthesize.
 */
class TourBackingExport {

    @Test
    fun export() = runTest(UnconfinedTestDispatcher()) {
        val root = File(System.getProperty("campfire.presentationResources")).parentFile.parentFile.parentFile
        val song = File(root, "tools/screenshots/library/library/songs/john_newton-amazing_grace.cho").readText()
        val out = File("build/tour-sound").apply { mkdirs() }
        // The song's own groove, which tour-sound.sh puts in build/tour-grooves, then each 3/4 built-in one.
        listOf("arpeggio-pad", "waltz", "waltz-ballad").forEach { id ->
            val own = File("build/tour-grooves/$id.cho")
            val groove = if (own.exists()) own.readText() else File(System.getProperty("campfire.presentationResources"), "commonMain/composeResources/files/backing/$id.cho").readText()
            val label = Regex("label=\"([^\"]*)\"").find(groove)!!.groupValues[1]
            val text = song.replaceFirst("\n\n", "\n{x_campfire_groove: $label}\n\n") + "\n" + groove
            (-5..6).forEach { transposition ->
                val metronome = RecordingMetronome()
                val player = BackingPlayer(
                    scope = backgroundScope,
                    metronome = metronome,
                    userPreferences = MutableStateFlow(testPreferences()),
                    mixer = MutableStateFlow(BackingMixer()),
                    clickPattern = { MetronomePattern(bpm = 80) },
                    isClickOfItsOwn = { true },
                    beatLevelsOf = { it.defaultBeatLevels() },
                    arrangingDispatcher = UnconfinedTestDispatcher(testScheduler),
                    arrange = ::backingLoopOf,
                    onNothingToPlay = { error("Nothing to play in the $id groove") },
                )
                val playback = SongPlayback(
                    transposition = transposition,
                    capo = EffectiveCapo(fret = 0, songFret = 0),
                    tempo = EffectiveTempo(bpm = 80, source = EffectiveTempo.Source.FILE, songBpm = 80),
                )
                SongBackingPlayback(scope = backgroundScope, player = player).play("song.cho", text, playback, SongBackingSection(environments = listOf(0), firstBar = 0))
                val pattern = metronome.starts.single()
                val a = pattern.accompaniment!!
                val lines = mutableListOf("${pattern.bpm} ${pattern.timeSignature.beats} ${pattern.timeSignature.unit} ${a.bars} ${a.referencePitch}")
                a.shortBars.forEach { (bar, beats) -> lines += "short $bar $beats" }
                a.spans.forEach { lines += "span ${it.firstBar} ${it.timeSignature.beats} ${it.timeSignature.unit} ${it.bpm}" }
                a.tracks.forEach { track ->
                    lines += "track ${track.level}"
                    track.hits.forEach { (tick, hit) ->
                        lines += "hit $tick ${hit.durationMillis} ${hit.level} ${hit.voice.name} ${hit.notes.joinToString(",").ifEmpty { "-" }} ${hit.partners.joinToString(",") { it?.toString() ?: "n" }.ifEmpty { "-" }}"
                    }
                }
                File(out, "$id$transposition.txt").writeText(lines.joinToString("\n") + "\n")
            }
        }
    }
}
