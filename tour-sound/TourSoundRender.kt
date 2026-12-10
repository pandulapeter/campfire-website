package com.pandulapeter.campfire.metronome.implementation

import com.pandulapeter.campfire.metronome.api.model.Accompaniment
import com.pandulapeter.campfire.metronome.api.model.AccompanimentHit
import com.pandulapeter.campfire.metronome.api.model.AccompanimentSpan
import com.pandulapeter.campfire.metronome.api.model.AccompanimentTrack
import com.pandulapeter.campfire.metronome.api.model.InstrumentHit
import com.pandulapeter.campfire.metronome.api.model.InstrumentVoice
import com.pandulapeter.campfire.metronome.api.model.MetronomePattern
import com.pandulapeter.campfire.metronome.api.model.TimeSignature
import kotlinx.coroutines.test.StandardTestDispatcher
import kotlinx.coroutines.test.TestScope
import kotlinx.coroutines.test.runCurrent
import kotlinx.coroutines.test.runTest
import java.io.File
import java.nio.ByteBuffer
import java.nio.ByteOrder
import kotlin.test.Test

/**
 * Not a test: synthesizes what TourBackingExport wrote with the app's own engine, as WAV files for the website's tour:
 * each backing as a loop with a second of the loop on either side of it, and the click's accented and plain beats.
 */
class TourSoundRender {

    private val rate = FakeAudioOutput.SAMPLE_RATE
    private val pad = rate

    private fun TestScope.engine(output: FakeAudioOutput) = MetronomeEngine(
        output = output,
        scope = backgroundScope,
        dispatcher = StandardTestDispatcher(testScheduler),
        createSilentOutput = { FakeAudioOutput() },
        createRenderer = { AccompanimentRenderer(it, testScheduler.timeSource) },
    )

    @Test
    fun render() = runTest {
        val input = File("../../../presentation/music/build/tour-sound")
        val out = File("build/tour-sound").apply { mkdirs() }
        input.listFiles().orEmpty().filter { it.extension == "txt" }.sortedBy { it.name }.forEach { file ->
            val pattern = parse(file.readLines())
            val output = FakeAudioOutput()
            engine(output).start(pattern)
            runCurrent()
            val a = pattern.accompaniment!!
            val loop = (rate * 60.0 / pattern.bpm * pattern.timeSignature.beats * a.bars).toInt()
            val samples = output.render(2 * loop + pad)
            writeWav(File(out, file.nameWithoutExtension + ".wav"), samples.copyOfRange(loop - pad, 2 * loop + pad))
            println("${file.name}: loop $loop frames, peak ${samples.maxOf { kotlin.math.abs(it.toInt()) }}")
        }
        // The click at a slow tempo, so that each beat rings out whole before the next.
        val output = FakeAudioOutput()
        engine(output).start(MetronomePattern(bpm = 30, timeSignature = TimeSignature(3, 4)))
        runCurrent()
        val samples = output.render(3 * 2 * rate)
        writeWav(File(out, "click-accent.wav"), samples.copyOfRange(0, rate / 2))
        writeWav(File(out, "click.wav"), samples.copyOfRange(2 * rate, 2 * rate + rate / 2))
    }

    private fun parse(lines: List<String>): MetronomePattern {
        val (bpm, beats, unit, bars, reference) = lines.first().split(" ").map { it.toInt() }
        val tracks = mutableListOf<MutableList<AccompanimentHit>>()
        val levels = mutableListOf<Float>()
        val shortBars = mutableMapOf<Int, Int>()
        val spans = mutableListOf<AccompanimentSpan>()
        lines.drop(1).map { it.split(" ") }.forEach { w ->
            when (w[0]) {
                "short" -> shortBars[w[1].toInt()] = w[2].toInt()
                "span" -> spans += AccompanimentSpan(w[1].toInt(), TimeSignature(w[2].toInt(), w[3].toInt()), w[4].toInt())
                "track" -> { tracks += mutableListOf<AccompanimentHit>(); levels += w[1].toFloat() }
                "hit" -> tracks.last() += AccompanimentHit(
                    tick = w[1].toInt(),
                    hit = InstrumentHit(
                        notes = if (w[5] == "-") emptyList() else w[5].split(",").map { it.toInt() },
                        durationMillis = w[2].toInt(),
                        level = w[3].toFloat(),
                        voice = InstrumentVoice.valueOf(w[4]),
                        partners = if (w[6] == "-") emptyList() else w[6].split(",").map { it.toIntOrNull() },
                    ),
                )
            }
        }
        val accompaniment = Accompaniment(
            tracks = tracks.mapIndexed { i, hits -> AccompanimentTrack(hits, levels[i]) },
            bars = bars,
            referencePitch = reference,
            shortBars = shortBars,
            spans = spans,
        )
        return MetronomePattern(bpm = bpm, timeSignature = TimeSignature(beats, unit), accompaniment = accompaniment, isClickSounding = false)
    }

    private fun writeWav(file: File, samples: ShortArray) {
        val data = ByteBuffer.allocate(44 + samples.size * 2).order(ByteOrder.LITTLE_ENDIAN)
        data.put("RIFF".toByteArray()).putInt(36 + samples.size * 2).put("WAVE".toByteArray())
        data.put("fmt ".toByteArray()).putInt(16).putShort(1).putShort(1).putInt(rate).putInt(rate * 2).putShort(2).putShort(16)
        data.put("data".toByteArray()).putInt(samples.size * 2)
        samples.forEach { data.putShort(it) }
        file.writeBytes(data.array())
    }
}
