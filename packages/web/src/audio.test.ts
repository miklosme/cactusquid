import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildEffectChain,
  createReverbImpulse,
  DSFX_DEFAULTS,
  HARD_CLIP_CURVE,
  hardClip16,
  SE_CHORUS,
  SE_ECHO,
  SE_FLANGER,
  SE_GARGLE,
  SE_REVERB,
  type FxAudioContext,
  type FxAudioNode,
  type FxAudioParam,
  type FxConvolverNode,
  type FxDelayNode,
  type FxGainNode,
  type FxOscillatorNode,
  type FxWaveShaperNode,
  type FxWorkletNode,
} from "./audio-fx.ts";
import type { PackSound } from "@cactusquid/runner";
import {
  createVoiceEffectRoute,
  DEFAULT_AUDIO_MIN_BYTES_PER_SEC,
  DEFAULT_FLANGER_WORKLET_TIMEOUT_MS,
  DEFAULT_MIDI_CHUNK_TIMEOUT_MS,
  DEFAULT_MIDI_INIT_TIMEOUT_MS,
  DEFAULT_MIDI_MAX_RETRIES,
  DEFAULT_MIDI_STALL_TIMEOUT_MS,
  DEFAULT_MIDI_WORKLET_TIMEOUT_MS,
  DEFAULT_SOUND_DECODE_TIMEOUT_MS,
  DEFAULT_SOUND_MAX_RETRIES,
  DEFAULT_SOUND_STALL_TIMEOUT_MS,
  MIDI_HOLD_TIMEOUT_MS,
  MIDI_TAIL_SEC,
  WebAudio,
} from "./audio.ts";
import {
  createMidiWorkerScript,
  createMidiWorkletScript,
  parseMidi,
  parseSoundFont,
  renderMidiLoopToPcm,
  renderMidiToPcm,
  sf2ConcaveAttenCb,
  sf2ConcaveGain,
  softLimit,
  type Sf2Zone,
  type SoundFont,
} from "./midi.ts";
// @ts-ignore Plain zero-dependency JS worklet module imported directly under Bun.
import { FlangerDsp } from "../vendor/audio-fx/flanger-worklet.js";

const ROOT = resolve(import.meta.dir, "../../..");
const SF2_PATH = join(ROOT, "packages/web/vendor/soundfont/gm-subset.sf2");

/** Builds a minimal single-track Format 0 MIDI file for deterministic timing tests. */
function makeSyntheticMidi(tpq: number, tempoUs: number, events: { delta: number; bytes: number[] }[]): Uint8Array {
  const vlq = (v: number): number[] => {
    const out = [v & 0x7f];
    let n = v >> 7;
    while (n > 0) {
      out.unshift((n & 0x7f) | 0x80);
      n >>= 7;
    }
    return out;
  };
  const trk: number[] = [
    0x00, 0xff, 0x51, 0x03, (tempoUs >> 16) & 0xff, (tempoUs >> 8) & 0xff, tempoUs & 0xff,
  ];
  for (const ev of events) trk.push(...vlq(ev.delta), ...ev.bytes);
  trk.push(0x00, 0xff, 0x2f, 0x00);

  const out = new Uint8Array(14 + 8 + trk.length);
  const dv = new DataView(out.buffer);
  out.set([0x4d, 0x54, 0x68, 0x64], 0); // MThd
  dv.setUint32(4, 6);
  dv.setUint16(8, 0); // format 0
  dv.setUint16(10, 1); // 1 track
  dv.setUint16(12, tpq);
  out.set([0x4d, 0x54, 0x72, 0x6b], 14); // MTrk
  dv.setUint32(18, trk.length);
  out.set(trk, 22);
  return out;
}

/** Builds a synthetic SoundFont with one zone for testing individual synth features in isolation. */
function makeSyntheticSf(samples: Float32Array, overrides: Partial<Sf2Zone> = {}): SoundFont {
  const zone: Sf2Zone = {
    keyLo: 0,
    keyHi: 127,
    velLo: 0,
    velHi: 127,
    sampleStart: 0,
    sampleEnd: samples.length,
    startLoop: 0,
    endLoop: samples.length,
    sampleRate: 22050,
    rootKey: 69,
    coarseTune: 0,
    fineTune: 0,
    scaleTuning: 100,
    sampleModes: 1,
    attenuationGain: 1,
    pan: 0,
    delaySec: 0,
    attackSec: 0.001,
    holdSec: 0,
    decaySec: 1.0,
    sustainCb: 0,
    sustainLevel: 1,
    releaseSec: 0.05,
    keynumToVolEnvHold: 0,
    keynumToVolEnvDecay: 0,
    initialFilterFc: 13500,
    initialFilterQ: 0,
    modEnvDelaySec: 0,
    modEnvAttackSec: 0.001,
    modEnvHoldSec: 0,
    modEnvDecaySec: 0.5,
    modEnvSustain: 0,
    modEnvReleaseSec: 0.05,
    modEnvToPitch: 0,
    modEnvToFilterFc: 0,
    vibLfoDelaySec: 0,
    vibLfoFreqHz: 6,
    vibLfoToPitch: 0,
    modLfoDelaySec: 0,
    modLfoFreqHz: 6,
    modLfoToPitch: 0,
    modLfoToFilterFc: 0,
    modLfoToVolume: 0,
    reverbSend: 0,
    chorusSend: 0,
    exclusiveClass: 0,
    ...overrides,
  };
  return { samples, presets: new Map([[0, [zone]]]) };
}

const GAME_MIDIS = [
  { name: "ted sound1.mid", path: "decompiled/ted-s-wet-adventure/dump/sounds/sound1.mid", minRatio: 0.75, maxRatio: 1.35 },
  { name: "nordic sndTitle.mid", path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndTitle.mid", minRatio: 0.45, maxRatio: 2.2 },
  { name: "nordic sndEat.mid", path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndEat.mid", minRatio: 0.85, maxRatio: 1.15 },
  { name: "nordic sndGreg.mid", path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndGreg.mid", minRatio: 0.8, maxRatio: 1.25 },
  { name: "nordic sndKeita.mid", path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndKeita.mid", minRatio: 0.85, maxRatio: 1.15 },
] as const;

describe("MIDI parser, SoundFont coverage, and SF2 synth", () => {
  const sf = parseSoundFont(new Uint8Array(readFileSync(SF2_PATH)));

  it("loads all 14 melodic presets and the percussion bank with centered mono-collapsed stereo instruments", () => {
    const expectedMelodic = [0, 4, 10, 11, 12, 37, 48, 56, 57, 60, 61, 66, 67, 73];
    for (const p of expectedMelodic) {
      expect(sf.presets.has(p)).toBe(true);
    }
    expect(sf.presets.has((128 << 7) | 0)).toBe(true);
    expect(sf.samples.length).toBeGreaterThan(100_000);

    // Piano (0:0) and Strings (0:48) were stereo pairs collapsed to mono and must not keep -500 hard-left pan.
    for (const presetNum of [0, 48]) {
      const zones = sf.presets.get(presetNum)!;
      for (const z of zones) {
        expect(z.pan).toBe(0);
      }
    }
  });

  it("covers every note in all five game MIDI files with zero fallback zones", () => {
    for (const entry of GAME_MIDIS) {
      const midi = parseMidi(new Uint8Array(readFileSync(join(ROOT, entry.path))));
      const chBank = new Array<number>(16).fill(0);
      chBank[9] = 128;
      const chProg = new Array<number>(16).fill(0);
      let noteOns = 0;
      let fallbacks = 0;

      for (const ev of midi.events) {
        if (ev.kind === "programChange") chProg[ev.channel] = ev.data1 & 0x7f;
        else if (ev.kind === "controlChange" && ev.data1 === 0 && ev.channel !== 9) chBank[ev.channel] = ev.data2 & 0x7f;
        else if (ev.kind === "noteOn") {
          noteOns++;
          const preset = sf.presets.get((chBank[ev.channel]! << 7) | chProg[ev.channel]!);
          expect(preset).toBeDefined();
          const matched = preset!.some(
            (z) => ev.data1 >= z.keyLo && ev.data1 <= z.keyHi && ev.data2 >= z.velLo && ev.data2 <= z.velHi,
          );
          if (!matched) fallbacks++;
        }
      }
      expect(noteOns).toBeGreaterThan(0);
      expect(fallbacks).toBe(0);
    }
  });

  it("renders all five game MIDI files with clean per-channel levels, stereo balance, no clipping, and release tails", () => {
    for (const entry of GAME_MIDIS) {
      const parsed = parseMidi(new Uint8Array(readFileSync(join(ROOT, entry.path))));
      const sr = 22050;
      const pcm = renderMidiToPcm(parsed, sf, sr, 2.0);
      expect(pcm.left.length).toBe(Math.ceil((parsed.duration + 2.0) * sr));
      expect(pcm.right.length).toBe(pcm.left.length);

      let peakL = 0;
      let peakR = 0;
      let sumSqL = 0;
      let sumSqR = 0;
      let clips = 0;
      for (let i = 0; i < pcm.left.length; i++) {
        const l = pcm.left[i]!;
        const r = pcm.right[i]!;
        expect(Number.isFinite(l) && Number.isFinite(r)).toBe(true);
        if (Math.abs(l) > peakL) peakL = Math.abs(l);
        if (Math.abs(r) > peakR) peakR = Math.abs(r);
        sumSqL += l * l;
        sumSqR += r * r;
        if (Math.abs(l) >= 0.99 || Math.abs(r) >= 0.99) clips++;
      }
      const rmsL = Math.sqrt(sumSqL / pcm.left.length);
      const rmsR = Math.sqrt(sumSqR / pcm.right.length);
      const ratio = rmsL / Math.max(1e-6, rmsR);

      expect(peakL).toBeGreaterThan(0.05);
      expect(peakR).toBeGreaterThan(0.05);
      expect(peakL).toBeLessThan(0.99);
      expect(peakR).toBeLessThan(0.99);
      expect(clips).toBe(0);
      expect(rmsL).toBeGreaterThan(0.01);
      expect(rmsR).toBeGreaterThan(0.01);
      expect(ratio).toBeGreaterThanOrEqual(entry.minRatio);
      expect(ratio).toBeLessThanOrEqual(entry.maxRatio);

      // Verify release/reverb tail rings past the final MIDI event
      const endFrame = Math.floor(parsed.duration * sr);
      let tailPeak = 0;
      for (let i = endFrame; i < Math.min(pcm.left.length, endFrame + Math.floor(0.5 * sr)); i++) {
        tailPeak = Math.max(tailPeak, Math.abs(pcm.left[i]!), Math.abs(pcm.right[i]!));
      }
      expect(tailPeak).toBeGreaterThan(1e-4);
    }
  });

  it("implements SF2.01 concave curves to 960 cB for CC7, CC11, and velocity, and a continuous soft limiter", () => {
    expect(sf2ConcaveAttenCb(0)).toBe(960);
    expect(sf2ConcaveGain(0)).toBe(0);
    expect(sf2ConcaveAttenCb(127)).toBe(0);
    expect(sf2ConcaveGain(127)).toBe(1);
    // At MIDI 64, concave attenuation is ~119 cB (~11.9 dB), gain ≈ (64/127)^2 ≈ 0.254 (~6 dB below linear)
    expect(sf2ConcaveAttenCb(64)).toBeCloseTo(119.05, 1);
    expect(sf2ConcaveGain(64)).toBeCloseTo((64 / 127) ** 2, 4);
    expect(sf2ConcaveGain(100)).toBeCloseTo((100 / 127) ** 2, 4);

    // Soft limiter: transparent <= 0.85, continuous at 0.85 (no step), monotonic, bounded in (-1, 1)
    expect(softLimit(0.5)).toBe(0.5);
    expect(softLimit(-0.85)).toBe(-0.85);
    expect(softLimit(0.85)).toBe(0.85);
    expect(Math.abs(softLimit(0.8501) - softLimit(0.85))).toBeLessThan(0.0002);
    expect(softLimit(0.95)).toBeGreaterThan(0.92);
    expect(softLimit(0.95)).toBeLessThan(0.96);
    expect(softLimit(1.2)).toBeGreaterThan(softLimit(1.0));
    expect(softLimit(1.2)).toBeLessThan(1.0);
    expect(softLimit(5.0)).toBeLessThanOrEqual(1.0);
    expect(softLimit(-5.0)).toBeGreaterThanOrEqual(-1.0);
  });

  it("decays and releases volume envelopes linearly in dB (exponentially in amplitude)", () => {
    const sr = 22050;
    const dc = new Float32Array(sr).fill(1.0);
    // 1.0 s decay (960 cB/s) to 480 cB (-48 dB) sustain: reaches -24 dB (0.0631) at t = 0.25 s
    const synthSf = makeSyntheticSf(dc, {
      attackSec: 0.001,
      holdSec: 0,
      decaySec: 1.0,
      sustainCb: 480,
      sustainLevel: Math.pow(10, -480 / 200),
      releaseSec: 0.5,
    });
    const midi = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0xb0, 7, 127] },
        { delta: 0, bytes: [0xb0, 91, 0] }, // dry
        { delta: 0, bytes: [0x90, 69, 127] },
        { delta: 960, bytes: [0x80, 69, 0] }, // Note off at 1.0 s
      ]),
    );
    const pcm = renderMidiToPcm(midi, synthSf, sr, 0.5);
    const peakStart = Math.abs(pcm.left[Math.floor(0.01 * sr)]!);
    const at250ms = Math.abs(pcm.left[Math.floor(0.25 * sr)]!);
    const ratio = at250ms / peakStart;
    // Exponential (-24 dB = 0.063), NOT linear (~0.5)
    expect(ratio).toBeGreaterThan(0.04);
    expect(ratio).toBeLessThan(0.10);
  });

  it("applies CC91 reverb send, CC93 chorus send, initialFilterFc, vibrato LFO, and loop-end wrap", () => {
    const sr = 22050;
    // Bright sawtooth wave (rich in harmonics for filter & chorus tests)
    const saw = new Float32Array(256);
    for (let i = 0; i < saw.length; i++) saw[i] = (i / saw.length) * 2 - 1;

    // 1. CC91 reverb send produces a reverb tail after note-off
    const dryMidi = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0xb0, 91, 0] },
        { delta: 0, bytes: [0x90, 69, 127] },
        { delta: 240, bytes: [0x80, 69, 0] },
      ]),
    );
    const wetRevMidi = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0xb0, 91, 100] },
        { delta: 0, bytes: [0x90, 69, 127] },
        { delta: 240, bytes: [0x80, 69, 0] },
      ]),
    );
    const baseSf = makeSyntheticSf(saw, { releaseSec: 0.02 });
    const dryPcm = renderMidiToPcm(dryMidi, baseSf, sr, 0.8);
    const revPcm = renderMidiToPcm(wetRevMidi, baseSf, sr, 0.8);
    let dryTail = 0;
    let revTail = 0;
    for (let i = Math.floor(0.45 * sr); i < dryPcm.left.length; i++) {
      dryTail += dryPcm.left[i]! * dryPcm.left[i]!;
      revTail += revPcm.left[i]! * revPcm.left[i]!;
    }
    expect(revTail).toBeGreaterThan(dryTail * 50 + 1e-4);

    // 2. CC93 chorus send creates stereo width (L != R) on a centered mono source
    const wetChoMidi = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0xb0, 91, 0] },
        { delta: 0, bytes: [0xb0, 93, 100] },
        { delta: 0, bytes: [0x90, 69, 127] },
        { delta: 480, bytes: [0x80, 69, 0] },
      ]),
    );
    const choPcm = renderMidiToPcm(wetChoMidi, baseSf, sr, 0.1);
    let diffSq = 0;
    for (let i = 0; i < choPcm.left.length; i++) {
      const d = choPcm.left[i]! - choPcm.right[i]!;
      diffSq += d * d;
    }
    expect(Math.sqrt(diffSq / choPcm.left.length)).toBeGreaterThan(0.005);

    // 3. initialFilterFc attenuates high-frequency energy
    const filteredSf = makeSyntheticSf(saw, { initialFilterFc: 6000 }); // ~261 Hz
    const openPcm = renderMidiToPcm(dryMidi, baseSf, sr, 0);
    const filtPcm = renderMidiToPcm(dryMidi, filteredSf, sr, 0);
    // Measure high-frequency content via first-difference RMS
    let hfOpen = 0;
    let hfFilt = 0;
    for (let i = 1; i < openPcm.left.length; i++) {
      const dO = openPcm.left[i]! - openPcm.left[i - 1]!;
      const dF = filtPcm.left[i]! - filtPcm.left[i - 1]!;
      hfOpen += dO * dO;
      hfFilt += dF * dF;
    }
    expect(hfFilt).toBeLessThan(hfOpen * 0.2);

    // 4. Vibrato LFO modulates pitch
    const vibSf = makeSyntheticSf(saw, { vibLfoFreqHz: 6, vibLfoToPitch: 100 });
    const vibPcm = renderMidiToPcm(dryMidi, vibSf, sr, 0);
    let vibDiff = 0;
    for (let i = 0; i < openPcm.left.length; i++) {
      vibDiff += Math.abs(openPcm.left[i]! - vibPcm.left[i]!);
    }
    expect(vibDiff / openPcm.left.length).toBeGreaterThan(0.01);

    // 5. Loop interpolation wraps at endLoop instead of reading samples[endLoop]
    const loopBuf = new Float32Array(20);
    loopBuf.fill(0.5, 0, 10);
    loopBuf.fill(-1.0, 10, 20); // sentinel outside loop [0..10)
    const loopSf = makeSyntheticSf(loopBuf, {
      sampleStart: 0,
      sampleEnd: 20,
      startLoop: 0,
      endLoop: 10,
      sampleModes: 1,
      fineTune: 37, // fractional step so pos lands between 9 and 10
    });
    const loopPcm = renderMidiToPcm(dryMidi, loopSf, sr, 0);
    // Every sample must stay >= 0 because loop [0..10) is all +0.5 and never reads -1.0 at index 10
    for (let i = 0; i < loopPcm.left.length; i++) {
      expect(loopPcm.left[i]!).toBeGreaterThanOrEqual(-1e-6);
    }
  });

  it("carries releases and effect sends seamlessly across the loop wrap for the three Nordic MIDIs", () => {
    const sr = 44100;
    const cases = [
      // Previously: single-pass loopEnd=duration had jumps of 0.087 (sndTitle), 0.120 (sndEat), 0.075 (sndGreg)
      // and 0.000 energy at pass 2 start on sndTitle & sndGreg.
      { path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndTitle.mid", maxJump: 0.04, cleanPass1: true },
      { path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndEat.mid", maxJump: 0.02, cleanPass1: false },
      { path: "decompiled/nordic-game-jam-the-game/dump/sounds/sndGreg.mid", maxJump: 0.02, cleanPass1: true },
    ] as const;

    const rms = (buf: Float32Array) => {
      let sq = 0;
      for (let i = 0; i < buf.length; i++) sq += buf[i]! * buf[i]!;
      return Math.sqrt(sq / Math.max(1, buf.length));
    };

    for (const c of cases) {
      const parsed = parseMidi(new Uint8Array(readFileSync(join(ROOT, c.path))));
      const loopPcm = renderMidiLoopToPcm(parsed, sf, sr);
      const idx = loopPcm.loopStartFrame;
      expect(loopPcm.loopEndFrame).toBe(idx * 2);
      expect(loopPcm.left.length).toBe(idx * 2);

      const jumpL = Math.abs(loopPcm.left[idx - 1]! - loopPcm.left[idx]!);
      const jumpR = Math.abs(loopPcm.right[idx - 1]! - loopPcm.right[idx]!);
      expect(Math.max(jumpL, jumpR)).toBeLessThan(c.maxJump);

      const win = Math.floor(0.05 * sr);
      const pass1StartRms = rms(loopPcm.left.subarray(0, win));
      const pass2StartRms = rms(loopPcm.left.subarray(idx, idx + win));
      if (c.cleanPass1) {
        // First pass has no carried tail; later passes carry release/reverb tail across the wrap
        expect(pass1StartRms).toBeLessThan(1e-4);
        expect(pass2StartRms).toBeGreaterThan(0.01);
      } else {
        expect(pass2StartRms).toBeGreaterThan(pass1StartRms);
      }
    }
  }, 15_000);

  it("increases volume on positive Mod LFO excursion for positive modLfoToVolume (SF2.01 §8.1.2 gen 13)", () => {
    const sr = 22050;
    const dc = new Float32Array(sr).fill(0.5);
    // +60 cB (+6 dB) at 2 Hz: positive LFO peak at t=0.125s (~2x), negative trough at t=0.375s (~0.5x)
    const synthSf = makeSyntheticSf(dc, {
      attackSec: 0.001,
      decaySec: 10,
      sustainCb: 0,
      sustainLevel: 1,
      releaseSec: 0.05,
      modLfoDelaySec: 0,
      modLfoFreqHz: 2,
      modLfoToVolume: 60,
    });
    const midi = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0xb0, 7, 127] },
        { delta: 0, bytes: [0xb0, 91, 0] },
        { delta: 0, bytes: [0x90, 69, 127] },
        { delta: 480, bytes: [0x80, 69, 0] }, // 0.5 s note
      ]),
    );
    const pcm = renderMidiToPcm(midi, synthSf, sr, 0);
    const atPosPeak = Math.abs(pcm.left[Math.floor(0.125 * sr)]!);
    const atNegTrough = Math.abs(pcm.left[Math.floor(0.375 * sr)]!);
    // Positive excursion must be louder than negative excursion (~12 dB = ~4x ratio)
    expect(atPosPeak).toBeGreaterThan(atNegTrough * 3.0);
  });
});

describe("FlangerDsp worklet delay line (plain code under Bun)", () => {
  it("sweeps below Web Audio's 128-sample floor without clamping and differs from dry across the sweep", () => {
    const sr = 44100;
    const dsp = new FlangerDsp(sr, {
      wetDryMix: DSFX_DEFAULTS.flanger.wetDryMix,
      delaySec: DSFX_DEFAULTS.flanger.delaySec,
      depthSec: DSFX_DEFAULTS.flanger.depthSec,
      feedback: DSFX_DEFAULTS.flanger.feedback,
      frequencyHz: DSFX_DEFAULTS.flanger.frequencyHz,
      phaseRad: 0,
    });

    // 4 seconds = one full 0.25 Hz LFO cycle; 1 kHz sine input
    const total = sr * 4;
    const inL = new Float32Array(total);
    const inR = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const s = Math.sin((2 * Math.PI * 1000 * i) / sr);
      inL[i] = s;
      inR[i] = s;
    }
    const outL = new Float32Array(total);
    const outR = new Float32Array(total);
    dsp.processBlock(inL, inR, outL, outR);

    // Measure RMS in 50 ms windows across t = 2..4 s (where delay sweeps 2.0 ms -> 0.1 ms -> 2.0 ms,
    // entirely below Web Audio's 2.9 ms 128-sample clamp) to verify the comb notch actively sweeps.
    let totalDiffSq = 0;
    for (let i = 0; i < total; i++) {
      const d = outL[i]! - inL[i]!;
      totalDiffSq += d * d;
    }
    expect(Math.sqrt(totalDiffSq / total)).toBeGreaterThan(0.1);

    const winLen = Math.floor(sr * 0.05);
    const subClampRms: number[] = [];
    for (let start = sr * 2; start + winLen <= total; start += winLen) {
      let sq = 0;
      for (let i = start; i < start + winLen; i++) sq += outL[i]! * outL[i]!;
      subClampRms.push(Math.sqrt(sq / winLen));
    }
    const minSub = Math.min(...subClampRms);
    const maxSub = Math.max(...subClampRms);
    expect(maxSub - minSub).toBeGreaterThan(0.2);
  });

  it("supports stereo LFO phase and rings out feedback tail after input stops", () => {
    const sr = 44100;
    const dsp = new FlangerDsp(sr, {
      wetDryMix: 0.5,
      delaySec: 0.002,
      depthSec: 0.0019,
      feedback: -0.5,
      frequencyHz: 0.25,
      phaseRad: Math.PI / 2,
    });
    const n = 22050;
    const inL = new Float32Array(n);
    const inR = new Float32Array(n);
    // 0.25 s burst followed by 0.25 s silence
    for (let i = 0; i < 11025; i++) {
      const s = Math.sin((2 * Math.PI * 800 * i) / sr);
      inL[i] = s;
      inR[i] = s;
    }
    const outL = new Float32Array(n);
    const outR = new Float32Array(n);
    dsp.processBlock(inL, inR, outL, outR);

    // 90° stereo phase produces distinct L and R channels on mono input
    let lrDiffSq = 0;
    for (let i = 0; i < 11025; i++) {
      const d = outL[i]! - outR[i]!;
      lrDiffSq += d * d;
    }
    expect(Math.sqrt(lrDiffSq / 11025)).toBeGreaterThan(0.05);

    // Feedback tail rings after input stops at sample 11025
    let tailPeak = 0;
    for (let i = 11025; i < 11500; i++) {
      tailPeak = Math.max(tailPeak, Math.abs(outL[i]!));
    }
    expect(tailPeak).toBeGreaterThan(0.01);
  });

  it("hard-clips per-buffer output to 16-bit full scale [-1, 1] without altering quiet signals", () => {
    const bytes = new Uint8Array(readFileSync(join(ROOT, "decompiled/mondo-agency/dump/sounds/whitenoise.wav")));
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    let p = 12, sr = 22050, ch = 1, bits = 16, dataOff = 0, dataSize = 0;
    while (p + 8 <= bytes.length) {
      const id = String.fromCharCode(bytes[p]!, bytes[p + 1]!, bytes[p + 2]!, bytes[p + 3]!);
      const sz = dv.getUint32(p + 4, true);
      if (id === "fmt ") { ch = dv.getUint16(p + 10, true); sr = dv.getUint32(p + 12, true); bits = dv.getUint16(p + 22, true); }
      else if (id === "data") { dataOff = p + 8; dataSize = sz; }
      p += 8 + sz + (sz & 1);
    }
    const bps = bits >> 3;
    const frames = Math.floor(dataSize / (ch * bps));
    const inL = new Float32Array(frames);
    const inR = new Float32Array(frames);
    for (let i = 0; i < frames; i++) {
      const s = bits === 8 ? (bytes[dataOff + i * ch]! - 128) / 128 : dv.getInt16(dataOff + i * ch * 2, true) / 32768;
      inL[i] = s;
      inR[i] = s;
    }
    const outL = new Float32Array(frames);
    const outR = new Float32Array(frames);
    const fl = DSFX_DEFAULTS.flanger;
    const dsp = new FlangerDsp(sr, {
      wetDryMix: fl.wetDryMix, delaySec: fl.delaySec, depthSec: fl.depthSec,
      feedback: fl.feedback, frequencyHz: fl.frequencyHz, phaseRad: 0,
    });
    dsp.processBlock(inL, inR, outL, outR);

    let peak = 0;
    let aboveOne = 0;
    for (let i = 0; i < frames; i++) {
      peak = Math.max(peak, Math.abs(outL[i]!), Math.abs(outR[i]!));
      if (Math.abs(outL[i]!) > 1 || Math.abs(outR[i]!) > 1) aboveOne++;
    }
    expect(peak).toBeLessThanOrEqual(1.0);
    expect(peak).toBeCloseTo(1.0, 4);
    expect(aboveOne).toBe(0);

    // hardClip16 is transparent in [-1, 1] and hard-clips outside [-1, 1]
    expect(hardClip16(0.5)).toBe(0.5);
    expect(hardClip16(-0.99)).toBe(-0.99);
    expect(hardClip16(1.363)).toBe(1.0);
    expect(hardClip16(-1.316)).toBe(-1.0);
  });
});

// ---- Mock Web Audio graph for DirectSound effect chain unit tests ----

interface MockNode extends FxAudioNode {
  kind: string;
  connections: (FxAudioNode | FxAudioParam)[];
  disconnected?: boolean;
}

interface MockParam extends FxAudioParam {
  scheduled: { value: number; time: number }[];
  cancelled: boolean;
}

class MockFxContext implements FxAudioContext {
  readonly sampleRate = 44100;
  readonly currentTime = 0;
  readonly gains: (FxGainNode & MockNode & { gain: MockParam })[] = [];
  readonly delays: (FxDelayNode & MockNode & { maxDelayTime: number })[] = [];
  readonly oscs: (FxOscillatorNode & MockNode & { started: boolean; stopped: boolean; periodicWave: unknown })[] = [];
  readonly convolvers: (FxConvolverNode & MockNode)[] = [];
  readonly splitters: MockNode[] = [];
  readonly mergers: MockNode[] = [];
  readonly worklets: (FxWorkletNode & MockNode & { name: string; options?: AudioWorkletNodeOptions; messages: unknown[] })[] = [];
  readonly waveShapers: (FxWaveShaperNode & MockNode)[] = [];
  readonly periodicWaves: { real: Float32Array; imag: Float32Array }[] = [];

  createGain(): FxGainNode {
    const param: MockParam = {
      value: 1,
      scheduled: [],
      cancelled: false,
      setValueAtTime(value: number, startTime: number) {
        this.scheduled.push({ value, time: startTime });
        return this;
      },
      cancelScheduledValues() {
        this.cancelled = true;
        return this;
      },
    };
    const node: FxGainNode & MockNode & { gain: MockParam } = {
      kind: "gain",
      gain: param,
      connections: [],
      disconnected: false,
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
      disconnect() {
        this.disconnected = true;
      },
    };
    this.gains.push(node);
    return node;
  }

  createDelay(maxDelayTime = 1): FxDelayNode {
    const node: FxDelayNode & MockNode & { maxDelayTime: number } = {
      kind: "delay",
      maxDelayTime,
      delayTime: { value: 0 },
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.delays.push(node);
    return node;
  }

  createOscillator(): FxOscillatorNode {
    const node: FxOscillatorNode & MockNode & { started: boolean; stopped: boolean; periodicWave: unknown } = {
      kind: "oscillator",
      type: "sine",
      frequency: { value: 440 },
      started: false,
      stopped: false,
      periodicWave: null,
      connections: [],
      setPeriodicWave(wave) {
        this.periodicWave = wave;
      },
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
      start() {
        this.started = true;
      },
      stop() {
        this.stopped = true;
      },
    };
    this.oscs.push(node);
    return node;
  }

  createConvolver(): FxConvolverNode {
    const node: FxConvolverNode & MockNode = {
      kind: "convolver",
      buffer: null,
      normalize: true,
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.convolvers.push(node);
    return node;
  }

  createChannelSplitter(): FxAudioNode {
    const node: MockNode = {
      kind: "splitter",
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.splitters.push(node);
    return node;
  }

  createChannelMerger(): FxAudioNode {
    const node: MockNode = {
      kind: "merger",
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.mergers.push(node);
    return node;
  }

  createPeriodicWave(real: Float32Array, imag: Float32Array): PeriodicWave {
    const w = { real, imag };
    this.periodicWaves.push(w);
    return w as unknown as PeriodicWave;
  }

  createWorkletNode(name: string, options?: AudioWorkletNodeOptions): FxWorkletNode {
    const messages: unknown[] = [];
    const node: FxWorkletNode & MockNode & { name: string; options?: AudioWorkletNodeOptions; messages: unknown[] } = {
      kind: "worklet",
      name,
      options,
      messages,
      port: { postMessage: (m) => messages.push(m) },
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.worklets.push(node);
    return node;
  }

  createWaveShaper(): FxWaveShaperNode {
    const node: FxWaveShaperNode & MockNode = {
      kind: "waveshaper",
      curve: null,
      oversample: "none",
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.waveShapers.push(node);
    return node;
  }

  createBuffer(numberOfChannels: number, length: number, sampleRate: number): AudioBuffer {
    const channels = Array.from({ length: numberOfChannels }, () => new Float32Array(length));
    return {
      numberOfChannels,
      length,
      sampleRate,
      duration: length / sampleRate,
      getChannelData: (ch: number) => channels[ch]!,
      copyFromChannel() {},
      copyToChannel() {},
    } as unknown as AudioBuffer;
  }
}

describe("DirectSound Web Audio effect chains", () => {
  it("returns null when effects bitmask is 0", () => {
    const ctx = new MockFxContext();
    expect(buildEffectChain(ctx, 0)).toBeNull();
    expect(ctx.gains.length).toBe(0);
  });

  it("builds stereo 90°-phase Chorus with DirectSound DMO defaults", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_CHORUS)!;
    expect(chain).not.toBeNull();
    expect(ctx.splitters.length).toBe(1);
    expect(ctx.mergers.length).toBe(1);
    expect(ctx.delays.length).toBe(2);
    expect(ctx.delays[0]!.delayTime.value).toBeCloseTo(DSFX_DEFAULTS.chorus.delaySec, 6);
    expect(ctx.delays[1]!.delayTime.value).toBeCloseTo(DSFX_DEFAULTS.chorus.delaySec, 6);
    expect(ctx.oscs.length).toBe(2);
    expect(ctx.oscs[0]!.type).toBe("sine");
    expect(ctx.oscs[0]!.frequency.value).toBeCloseTo(1.1, 4);
    expect(ctx.oscs[1]!.frequency.value).toBeCloseTo(1.1, 4);
    expect(ctx.oscs[1]!.periodicWave).not.toBeNull();
    expect(ctx.periodicWaves.length).toBe(1);
    expect(ctx.periodicWaves[0]!.real[1]!).toBeCloseTo(1, 5); // sin(90°) = 1 (cosine)
    expect(ctx.periodicWaves[0]!.imag[1]!).toBeCloseTo(0, 5); // cos(90°) = 0
    expect(ctx.oscs.every((o) => o.started)).toBe(true);
    chain.dispose();
    expect(ctx.oscs.every((o) => o.stopped)).toBe(true);
  });

  it("builds Echo with DirectSound DMO defaults (500 ms, 50% feedback, 50% wet/dry)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_ECHO)!;
    expect(chain).not.toBeNull();
    expect(ctx.delays.length).toBe(1);
    expect(ctx.delays[0]!.delayTime.value).toBeCloseTo(0.5, 4);
    expect(ctx.oscs.length).toBe(0);
    expect(ctx.gains.filter((g) => g.gain.value === 0.5).length).toBe(3);
  });

  it("builds Flanger using the AudioWorkletProcessor (no DelayNode feedback cycle)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_FLANGER)!;
    expect(chain).not.toBeNull();
    expect(ctx.worklets.length).toBe(1);
    expect(ctx.delays.length).toBe(0);
    expect(ctx.worklets[0]!.name).toBe("dsfx-flanger");
    expect(ctx.worklets[0]!.options?.processorOptions).toMatchObject({
      wetDryMix: 0.5,
      delaySec: 0.002,
      feedback: -0.5,
      frequencyHz: 0.25,
      phaseRad: 0,
    });
    chain.dispose();
    expect(ctx.worklets[0]!.messages).toEqual(["stop"]);
  });

  it("builds Gargle with DirectSound DMO defaults (20 Hz triangle 100% AM)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_GARGLE)!;
    expect(chain).not.toBeNull();
    expect(ctx.oscs.length).toBe(1);
    expect(ctx.oscs[0]!.type).toBe("triangle");
    expect(ctx.oscs[0]!.frequency.value).toBe(20);
    expect(ctx.gains.filter((g) => g.gain.value === 0.5).length).toBe(2);
    chain.dispose();
    expect(ctx.oscs[0]!.stopped).toBe(true);
  });

  it("builds WavesReverb with 0 dB dry/wet gain, normalize=false, and frequency-dependent HF damping", () => {
    const ctx = new MockFxContext();
    const ir = createReverbImpulse(ctx);
    expect(ir.numberOfChannels).toBe(2);
    expect(ir.length).toBe(44100);
    const ch0 = ir.getChannelData(0);
    // Early energy much stronger than late energy (RT60 decay)
    let early = 0;
    let late = 0;
    for (let i = 0; i < 4410; i++) early += ch0[i]! * ch0[i]!;
    for (let i = 39690; i < 44100; i++) late += ch0[i]! * ch0[i]!;
    expect(early).toBeGreaterThan(late * 100);

    // High-frequency ratio (first-diff energy / total energy) must drop sharply from early (0..8ms) to mid tail (200..400ms)
    let earlyWinTotal = 0;
    let earlyHf = 0;
    let midTotal = 0;
    let midHf = 0;
    for (let i = 1; i < 350; i++) {
      earlyWinTotal += ch0[i]! * ch0[i]!;
      const d = ch0[i]! - ch0[i - 1]!;
      earlyHf += d * d;
    }
    for (let i = 8820; i < 17640; i++) {
      midTotal += ch0[i]! * ch0[i]!;
      const d = ch0[i]! - ch0[i - 1]!;
      midHf += d * d;
    }
    expect(midHf / Math.max(1e-9, midTotal)).toBeLessThan((earlyHf / Math.max(1e-9, earlyWinTotal)) * 0.5);

    const chain = buildEffectChain(ctx, SE_REVERB, ir)!;
    expect(chain).not.toBeNull();
    expect(ctx.convolvers.length).toBe(1);
    expect(ctx.convolvers[0]!.buffer).toBe(ir);
    expect(ctx.convolvers[0]!.normalize).toBe(false);
    // InGain=0 dB (1.0), dry=0 dB (1.0), wet=0 dB (1.0), output=1.0
    expect(ctx.gains.every((g) => g.gain.value === 1.0)).toBe(true);
  });

  it("chains multiple effects in series and disposes all oscillators and worklets", () => {
    const ctx = new MockFxContext();
    const allFlags = SE_CHORUS | SE_ECHO | SE_FLANGER | SE_GARGLE | SE_REVERB;
    const chain = buildEffectChain(ctx, allFlags)!;
    expect(chain).not.toBeNull();
    // 2 delays (chorus L/R) + 1 delay (echo), 2 oscillators (chorus L/R) + 1 (gargle), 1 worklet (flanger), 1 convolver (reverb)
    expect(ctx.delays.length).toBe(3);
    expect(ctx.oscs.length).toBe(3);
    expect(ctx.worklets.length).toBe(1);
    expect(ctx.convolvers.length).toBe(1);
    expect(ctx.oscs.every((o) => o.started)).toBe(true);
    // Per-buffer 16-bit hard-clip WaveShaper at chain output (no limiter, no gain change)
    expect(ctx.waveShapers.length).toBe(1);
    expect(ctx.waveShapers[0]!.curve).toBe(HARD_CLIP_CURVE);
    expect(ctx.waveShapers[0]!.oversample).toBe("none");
    expect(chain.output).toBe(ctx.waveShapers[0]!);
    chain.dispose();
    expect(ctx.oscs.every((o) => o.stopped)).toBe(true);
    expect(ctx.worklets[0]!.messages).toEqual(["stop"]);
  });

  it("cuts DirectSound effect output at buffer end for one-shots and immediately on stop()", () => {
    const ctx = new MockFxContext();
    const source = ctx.createGain();
    const dest = ctx.createGain();
    const route = createVoiceEffectRoute(
      ctx,
      SE_REVERB | SE_ECHO | SE_FLANGER,
      createReverbImpulse(ctx),
      source,
      dest,
      false,
      1.25,
      0.75,
    )!;
    expect(route).not.toBeNull();
    const gate = route.gate as FxGainNode & MockNode & { gain: MockParam };
    expect(gate.gain.value).toBe(1);
    // One-shot schedules sample-accurate cut to 0 at startTime + duration (no tail past buffer end)
    expect(gate.gain.scheduled).toEqual([{ value: 0, time: 2.0 }]);
    expect(gate.disconnected).toBe(false);

    // Calling stop() immediately silences, disconnects, and disposes the effect chain
    route.stop();
    expect(gate.gain.cancelled).toBe(true);
    expect(gate.gain.value).toBe(0);
    expect(gate.disconnected).toBe(true);
    expect(ctx.worklets[0]!.messages).toEqual(["stop"]);

    // Looping voice keeps gate open (no buffer-end cut) until stop() is called
    const ctxLoop = new MockFxContext();
    const loopRoute = createVoiceEffectRoute(
      ctxLoop,
      SE_CHORUS,
      undefined,
      ctxLoop.createGain(),
      ctxLoop.createGain(),
      true,
      0.5,
      2.0,
    )!;
    const loopGate = loopRoute.gate as FxGainNode & MockNode & { gain: MockParam };
    expect(loopGate.gain.scheduled).toEqual([]);
    expect(ctxLoop.oscs.every((o) => !o.stopped)).toBe(true);
    loopRoute.stop();
    expect(loopGate.gain.value).toBe(0);
    expect(loopGate.disconnected).toBe(true);
    expect(ctxLoop.oscs.every((o) => o.stopped)).toBe(true);
  });
});

// ---- Mock AudioWorkletGlobalScope + AudioContext for off-startup MIDI tests ----

interface MockWorkletProcessor {
  port: {
    onmessage: ((ev: { data: any }) => void) | null;
    postMessage(data: any): void;
  };
  process(inputs: Float32Array[][], outputs: Float32Array[][]): boolean;
}

/** Instantiates `createMidiWorkletScript()` in an isolated AudioWorkletGlobalScope for Bun tests. */
function createMockMidiWorkletHost(sampleRate: number) {
  const processors = new Map<string, new (options?: AudioWorkletNodeOptions) => MockWorkletProcessor>();

  class BaseProcessor {
    port: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (data: any) => void };
    _onReply: ((data: any) => void) | null = null;
    constructor() {
      this.port = {
        onmessage: null,
        postMessage: (data: any) => {
          this._onReply?.(data);
        },
      };
    }
  }

  return {
    registerFromScript(script: string) {
      const fn = new Function("AudioWorkletProcessor", "registerProcessor", "sampleRate", script);
      fn(
        BaseProcessor,
        (name: string, ctor: new (options?: AudioWorkletNodeOptions) => MockWorkletProcessor) => {
          processors.set(name, ctor);
        },
        sampleRate,
      );
    },
    hasProcessor(name: string): boolean {
      return processors.has(name);
    },
    createNode(name: string, options?: AudioWorkletNodeOptions) {
      const Ctor = processors.get(name);
      if (!Ctor) throw new Error(`Unknown AudioWorkletProcessor ${name}`);
      const proc = new Ctor(options) as MockWorkletProcessor & { _onReply: ((data: any) => void) | null };
      const nodeMessagesFromMain: unknown[] = [];
      const node = {
        kind: "worklet",
        name,
        options,
        processor: proc,
        disconnected: false,
        connections: [] as unknown[],
        messagesFromMain: nodeMessagesFromMain,
        port: {
          onmessage: null as ((ev: { data: any }) => void) | null,
          postMessage(data: any) {
            nodeMessagesFromMain.push(data);
            proc.port.onmessage?.({ data });
          },
        },
        connect(dest: unknown) {
          this.connections.push(dest);
          return dest;
        },
        disconnect() {
          this.disconnected = true;
        },
      };
      proc._onReply = (data: any) => {
        node.port.onmessage?.({ data });
      };
      return node;
    },
  };
}

class MockWebAudioContext extends MockFxContext {
  readonly destination: MockNode = { kind: "destination", connections: [], connect: (d) => d as FxAudioNode };
  readonly bufferSources: {
    buffer: AudioBuffer | null;
    loop: boolean;
    loopStart: number;
    loopEnd: number;
    started: { when?: number; offset?: number; duration?: number }[];
    stopped: boolean;
    disconnected: boolean;
    onended: (() => void) | null;
    connect(dest: unknown): unknown;
    disconnect(): void;
    start(when?: number, offset?: number, duration?: number): void;
    stop(): void;
  }[] = [];
  readonly workletNodes: ReturnType<ReturnType<typeof createMockMidiWorkletHost>["createNode"]>[] = [];
  readonly workletHost: ReturnType<typeof createMockMidiWorkletHost>;
  audioWorklet: { addModule: (urlOrScript: string) => Promise<void> } | undefined;
  readonly addedModules: string[] = [];
  closed = false;

  constructor(withWorklet = true) {
    super();
    this.workletHost = createMockMidiWorkletHost(this.sampleRate);
    this.audioWorklet = withWorklet
      ? {
          addModule: async (urlOrScript: string) => {
            this.addedModules.push(urlOrScript);
            const script = urlOrScript.startsWith("blob:")
              ? await fetch(urlOrScript).then((r) => r.text())
              : urlOrScript;
            if (script.includes("registerProcessor")) {
              this.workletHost.registerFromScript(script);
            }
          },
        }
      : undefined;
  }

  createStereoPanner() {
    return {
      kind: "panner",
      pan: { value: 0 },
      connections: [] as unknown[],
      connect(dest: unknown) {
        this.connections.push(dest);
        return dest;
      },
    };
  }

  createBufferSource() {
    const src = {
      buffer: null as AudioBuffer | null,
      loop: false,
      loopStart: 0,
      loopEnd: 0,
      started: [] as { when?: number; offset?: number; duration?: number }[],
      stopped: false,
      disconnected: false,
      onended: null as (() => void) | null,
      connections: [] as unknown[],
      connect(dest: unknown) {
        this.connections.push(dest);
        return dest;
      },
      disconnect() {
        this.disconnected = true;
      },
      start(when?: number, offset?: number, duration?: number) {
        this.started.push({ when, offset, duration });
      },
      stop() {
        this.stopped = true;
      },
    };
    this.bufferSources.push(src);
    return src;
  }

  state: AudioContextState = "suspended";
  async decodeAudioData() {
    return this.createBuffer(2, 1024, this.sampleRate);
  }

  async resume() {
    if (this.state === "closed") throw new DOMException("AudioContext is closed.", "InvalidStateError");
    this.state = "running";
  }
  async suspend() {
    if (this.state === "closed") throw new DOMException("AudioContext is closed.", "InvalidStateError");
    this.state = "suspended";
  }
  async close() {
    this.closed = true;
    this.state = "closed";
  }
}

const flushMicrotasks = async (turns = 40) => {
  for (let i = 0; i < turns; i++) await Promise.resolve();
};

const waitMacrotasks = async (ms = 20) => {
  await new Promise((r) => setTimeout(r, ms));
  await flushMicrotasks(20);
};

describe("Real-time MIDI AudioWorklet & Worker parity", () => {
  const sfBytes = new Uint8Array(readFileSync(SF2_PATH));
  const sf = parseSoundFont(sfBytes);

  it("matches renderMidiLoopToPcm sample-for-sample across pass 1, pass 2, and pass 3+ for all five game MIDIs", () => {
    const sr = 22050;
    const host = createMockMidiWorkletHost(sr);
    host.registerFromScript(createMidiWorkletScript());
    expect(host.hasProcessor("gm-midi-bank")).toBe(true);
    expect(host.hasProcessor("gm-midi-voice")).toBe(true);

    // Load SoundFont into the worklet global scope via gm-midi-bank
    const bankNode = host.createNode("gm-midi-bank");
    let bankReady = false;
    bankNode.port.onmessage = (ev) => {
      if (ev.data?.type === "ready") bankReady = true;
    };
    const sfCopy = sfBytes.slice().buffer;
    bankNode.port.postMessage({ type: "loadSf2", buffer: sfCopy });
    expect(bankReady).toBe(true);
    // Bank processor terminates itself after loading SF2
    expect(bankNode.processor.process([], [])).toBe(false);

    for (const entry of GAME_MIDIS) {
      const parsed = parseMidi(new Uint8Array(readFileSync(join(ROOT, entry.path))));
      const direct = renderMidiLoopToPcm(parsed, sf, sr);
      const voiceNode = host.createNode("gm-midi-voice", {
        processorOptions: { midi: parsed, loop: true },
      });

      const loopFrames = direct.loopStartFrame;
      expect(direct.loopEndFrame).toBe(loopFrames * 2);
      const outL = new Float32Array(128);
      const outR = new Float32Array(128);

      // Stream 3 full passes in 128-sample Web Audio quanta:
      // pass 1 [0, loopFrames), pass 2 [loopFrames, 2*loopFrames), pass 3 [2*loopFrames, 3*loopFrames).
      const totalCheck = loopFrames * 3;
      let maxDiff = 0;
      let mismatches = 0;
      for (let pos = 0; pos < totalCheck; pos += 128) {
        const alive = voiceNode.processor.process([], [[outL, outR]]);
        expect(alive).toBe(true);
        const n = Math.min(128, totalCheck - pos);
        for (let i = 0; i < n; i++) {
          const idx = pos + i;
          // Pass 3 must equal pass 2 sample-for-sample
          const refIdx = idx < loopFrames * 2 ? idx : loopFrames + (idx - loopFrames * 2);
          const dL = Math.abs(outL[i]! - direct.left[refIdx]!);
          const dR = Math.abs(outR[i]! - direct.right[refIdx]!);
          if (!Number.isFinite(outL[i]!) || !Number.isFinite(outR[i]!) || dL > 0 || dR > 0) {
            mismatches++;
            if (dL > maxDiff) maxDiff = dL;
            if (dR > maxDiff) maxDiff = dR;
          }
        }
      }
      expect(mismatches).toBe(0);
      expect(maxDiff).toBe(0);

      // Sending "stop" terminates the looping worklet voice immediately
      voiceNode.port.postMessage("stop");
      expect(voiceNode.processor.process([], [[outL, outR]])).toBe(false);
    }
  }, 20_000);

  it("matches renderMidiToPcm sample-for-sample for one-shot playback and posts ended on completion", () => {
    const sr = 22050;
    const host = createMockMidiWorkletHost(sr);
    host.registerFromScript(createMidiWorkletScript());
    const bankNode = host.createNode("gm-midi-bank");
    bankNode.port.postMessage({ type: "loadSf2", buffer: sfBytes.slice().buffer });

    const parsed = parseMidi(
      makeSyntheticMidi(480, 500_000, [
        { delta: 0, bytes: [0x90, 60, 100] },
        { delta: 240, bytes: [0x80, 60, 0] },
      ]),
    );
    const direct = renderMidiToPcm(parsed, sf, sr, 0.5, 1);
    const voiceNode = host.createNode("gm-midi-voice", {
      processorOptions: { midi: parsed, loop: false, tailSec: 0.5 },
    });

    let endedCount = 0;
    voiceNode.port.onmessage = (ev) => {
      if (ev.data?.type === "ended") endedCount++;
    };

    const outL = new Float32Array(128);
    const outR = new Float32Array(128);
    let pos = 0;
    let alive = true;
    while (alive) {
      alive = voiceNode.processor.process([], [[outL, outR]]);
      for (let i = 0; i < 128; i++) {
        const idx = pos + i;
        const expL = idx < direct.left.length ? direct.left[idx]! : 0;
        const expR = idx < direct.right.length ? direct.right[idx]! : 0;
        expect(outL[i]!).toBe(expL);
        expect(outR[i]!).toBe(expR);
      }
      pos += 128;
      expect(pos).toBeLessThan(direct.left.length + 256);
    }
    expect(pos).toBeGreaterThanOrEqual(direct.left.length);
    expect(endedCount).toBe(1);
  });

  it("fallback Worker script renders renderMidiLoopToPcm identically", () => {
    const sr = 22050;
    const posted: any[] = [];
    const mockSelf: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (msg: any) => void } = {
      onmessage: null,
      postMessage(msg: any) {
        posted.push(msg);
      },
    };
    const fn = new Function("self", createMidiWorkerScript());
    fn(mockSelf);
    mockSelf.onmessage!({ data: { type: "loadSf2", buffer: sfBytes.slice().buffer } });
    expect(posted[0]).toEqual({ type: "sf2Ready" });

    const parsed = parseMidi(new Uint8Array(readFileSync(join(ROOT, GAME_MIDIS[4].path))));
    const direct = renderMidiLoopToPcm(parsed, sf, sr);
    mockSelf.onmessage!({ data: { type: "renderLoop", id: 7, midi: parsed, sampleRate: sr } });

    const reply = posted[1];
    expect(reply.type).toBe("rendered");
    expect(reply.id).toBe(7);
    expect(reply.loopStartFrame).toBe(direct.loopStartFrame);
    expect(reply.loopEndFrame).toBe(direct.loopEndFrame);
    const left = new Float32Array(reply.left);
    const right = new Float32Array(reply.right);
    expect(left.length).toBe(direct.left.length);
    for (let i = 0; i < left.length; i++) {
      if (left[i] !== direct.left[i] || right[i] !== direct.right[i]) {
        throw new Error(`Worker mismatch at frame ${i}`);
      }
    }
  });
});

describe("WebAudio off-startup MIDI scheduling, hold, and playback semantics", () => {
  const sfBytes = new Uint8Array(readFileSync(SF2_PATH));
  const tinyMidiBytes = makeSyntheticMidi(480, 500_000, [
    { delta: 0, bytes: [0x90, 60, 100] },
    { delta: 240, bytes: [0x80, 60, 0] },
  ]);

  const makeSound = (name: string, file: string, kind: number, effects = 0): PackSound => ({
    name,
    kind,
    volume: 1,
    pan: 0,
    effects,
    file,
  });

  function createDeferred<T>() {
    let resolve!: (v: T) => void;
    let reject!: (e: unknown) => void;
    const promise = new Promise<T>((res, rej) => {
      resolve = res;
      reject = rej;
    });
    return { promise, resolve, reject };
  }

  function makeBytesResponse(bytes: Uint8Array): Response {
    const copy = bytes.slice();
    return new Response(copy.buffer, { status: 200 });
  }

  it("performs zero MIDI or SoundFont fetches during WebAudio.load and holds via isWaiting until ready", async () => {
    const ctx = new MockWebAudioContext(true);
    const fetchedUrls: string[] = [];
    const sfGate = createDeferred<Response>();
    const midiGate = createDeferred<Response>();
    let nowMs = 1000;

    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      fetchedUrls.push(s);
      if (s.endsWith(".sf2")) return sfGate.promise;
      if (s.endsWith(".mid")) return midiGate.promise;
      return Promise.resolve(new Response(new ArrayBuffer(64), { status: 200 }));
    }) as typeof fetch;

    const sounds: (PackSound | null)[] = [
      makeSound("bgm", "title.mid", 1, SE_CHORUS),
      makeSound("sfx", "beep.wav", 0, 0),
    ];

    const audio = await WebAudio.load(sounds, "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      now: () => nowMs,
      midiHoldTimeoutMs: 500,
      createWorkletNode: (_c, name, opts) => {
        const node = ctx.workletHost.createNode(name, opts);
        ctx.workletNodes.push(node);
        return node as unknown as AudioWorkletNode;
      },
    });

    // Startup loaded only the WAV; zero SF2 or MIDI fetches occurred before frame 1.
    expect(fetchedUrls).toEqual(["/pack/sounds/beep.wav"]);
    expect(ctx.addedModules).toEqual([]);
    expect(audio.isPlaying(0)).toBe(false);

    // Game plays MIDI on step 0: isPlaying and isWaiting become true immediately.
    audio.play(0, true);
    expect(audio.isPlaying(0)).toBe(true);
    expect(audio.isWaiting()).toBe(true);

    // Still holding before timeout
    nowMs += 400;
    expect(audio.isWaiting()).toBe(true);

    // Release SF2 and MIDI fetches -> worklet initializes and voice starts immediately
    sfGate.resolve(makeBytesResponse(sfBytes));
    midiGate.resolve(makeBytesResponse(tinyMidiBytes));
    await flushMicrotasks(60);

    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);
    const voiceNodes = ctx.workletNodes.filter((n) => n.name === "gm-midi-voice");
    expect(voiceNodes.length).toBe(1);
    expect((voiceNodes[0]!.options?.processorOptions as any).loop).toBe(true);

    audio.close();
    expect(audio.isPlaying(0)).toBe(false);
  });

  it("releases isWaiting after midiHoldTimeoutMs and still starts the MIDI as soon as ready", async () => {
    const ctx = new MockWebAudioContext(true);
    const sfGate = createDeferred<Response>();
    const midiGate = createDeferred<Response>();
    let nowMs = 0;

    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      if (s.endsWith(".sf2")) return sfGate.promise;
      return midiGate.promise;
    }) as typeof fetch;

    const audio = await WebAudio.load([makeSound("bgm", "title.mid", 1)], "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      now: () => nowMs,
      midiHoldTimeoutMs: 250,
      createWorkletNode: (_c, name, opts) => {
        const node = ctx.workletHost.createNode(name, opts);
        ctx.workletNodes.push(node);
        return node as unknown as AudioWorkletNode;
      },
    });

    expect(MIDI_HOLD_TIMEOUT_MS).toBeGreaterThan(0);
    audio.play(0, true);
    expect(audio.isWaiting()).toBe(true);
    expect(audio.isPlaying(0)).toBe(true);

    // Past the stated hold limit: gameplay unblocks, sound remains logically playing
    nowMs = 250;
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);

    // Assets finally arrive: voice starts as soon as ready
    sfGate.resolve(makeBytesResponse(sfBytes));
    midiGate.resolve(makeBytesResponse(tinyMidiBytes));
    await flushMicrotasks(60);

    const voiceNodes = ctx.workletNodes.filter((n) => n.name === "gm-midi-voice");
    expect(voiceNodes.length).toBe(1);
    expect(audio.isPlaying(0)).toBe(true);
    audio.close();
  });

  it("handles sound_stop while pending without starting later, and sound_play vs sound_loop on the same MIDI", async () => {
    const ctx = new MockWebAudioContext(true);
    const sfGate = createDeferred<Response>();
    const midiGate0 = createDeferred<Response>();
    const midiGate1 = createDeferred<Response>();

    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      if (s.endsWith(".sf2")) return sfGate.promise;
      if (s.includes("a.mid")) return midiGate0.promise;
      return midiGate1.promise;
    }) as typeof fetch;

    const sounds: (PackSound | null)[] = [
      makeSound("bgmA", "a.mid", 1), // kind=1 (exclusive background)
      makeSound("sfxB", "b.mid", 0), // kind=0 (normal sound)
    ];

    const audio = await WebAudio.load(sounds, "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      createWorkletNode: (_c, name, opts) => {
        const node = ctx.workletHost.createNode(name, opts);
        ctx.workletNodes.push(node);
        return node as unknown as AudioWorkletNode;
      },
    });

    // 1. Stop while pending cancels playback and clears isWaiting + isPlaying
    audio.play(0, true);
    expect(audio.isWaiting()).toBe(true);
    expect(audio.isPlaying(0)).toBe(true);
    audio.stop(0);
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(false);

    sfGate.resolve(makeBytesResponse(sfBytes));
    midiGate0.resolve(makeBytesResponse(tinyMidiBytes));
    midiGate1.resolve(makeBytesResponse(tinyMidiBytes));
    await flushMicrotasks(60);

    // Cancelled pending play must never spawn a voice after load completes
    expect(ctx.workletNodes.filter((n) => n.name === "gm-midi-voice").length).toBe(0);
    expect(audio.isPlaying(0)).toBe(false);

    // 2. Background MIDI (kind=1): sound_loop then sound_play on the same MIDI replaces the loop
    audio.play(0, true);
    expect(audio.isWaiting()).toBe(false); // already cached & ready -> synchronous start!
    expect(audio.isPlaying(0)).toBe(true);
    const voices0 = () => ctx.workletNodes.filter((n) => n.name === "gm-midi-voice");
    expect(voices0().length).toBe(1);
    expect((voices0()[0]!.options?.processorOptions as any).loop).toBe(true);

    audio.play(0, false); // one-shot replaces looping background voice
    expect(voices0().length).toBe(2);
    expect(voices0()[0]!.messagesFromMain).toEqual(["stop"]);
    expect((voices0()[1]!.options?.processorOptions as any).loop).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);

    // One-shot ends naturally -> isPlaying becomes false
    const outL = new Float32Array(128);
    const outR = new Float32Array(128);
    while (voices0()[1]!.processor.process([], [[outL, outR]])) {
      // drain until finished
    }
    expect(audio.isPlaying(0)).toBe(false);

    // 3. Normal MIDI (kind=0): overlapping one-shots, loop stops prior voices, stopAll stops all
    audio.play(1, false);
    audio.play(1, false);
    expect(audio.isPlaying(1)).toBe(true);
    const beforeLoopCount = voices0().length;
    audio.play(1, true); // looping stops prior voices of sound 1
    expect(voices0()[beforeLoopCount - 2]!.messagesFromMain).toEqual(["stop"]);
    expect(voices0()[beforeLoopCount - 1]!.messagesFromMain).toEqual(["stop"]);
    expect(voices0().length).toBe(beforeLoopCount + 1);
    expect((voices0()[beforeLoopCount]!.options?.processorOptions as any).loop).toBe(true);

    // One-shot on normal sound while loop plays overlaps without stopping the loop
    audio.play(1, false);
    expect(voices0()[beforeLoopCount]!.messagesFromMain).toEqual([]);
    expect(audio.isPlaying(1)).toBe(true);

    audio.stopAll();
    expect(audio.isPlaying(1)).toBe(false);
    expect(voices0()[beforeLoopCount]!.messagesFromMain).toEqual(["stop"]);
    audio.close();
  });

  it("streams looping and one-shot MIDI in the non-AudioWorklet fallback with bit-exact worklet sample parity (including 2.0 s one-shot tail)", async () => {
    const sf = parseSoundFont(sfBytes);
    const parsedTiny = parseMidi(tinyMidiBytes);
    const ctx = new MockWebAudioContext(false); // audioWorklet unavailable
    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
      return Promise.resolve(makeBytesResponse(tinyMidiBytes));
    }) as typeof fetch;

    const streamStarts: { loop: boolean; tailSec?: number }[] = [];
    const chunkMessages: { id: number; chunkIndex: number; done: boolean; frameCount: number }[] = [];
    const createMockWorker = (script: string) => {
      const mockSelf: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (msg: any) => void } = {
        onmessage: null,
        postMessage(msg: any) {
          if (msg?.type === "streamChunk") {
            chunkMessages.push({
              id: msg.id,
              chunkIndex: msg.chunkIndex,
              done: msg.done,
              frameCount: msg.frameCount,
            });
          }
          worker.onmessage?.({ data: msg });
        },
      };
      const worker = {
        onmessage: null as ((ev: { data: any }) => void) | null,
        onerror: null as ((ev: any) => void) | null,
        postMessage(msg: any) {
          if (msg?.type === "streamStart") streamStarts.push({ loop: Boolean(msg.loop), tailSec: msg.tailSec });
          mockSelf.onmessage?.({ data: msg });
        },
        terminate() {},
      };
      new Function("self", script)(mockSelf);
      return worker as unknown as Worker;
    };

    const audio = await WebAudio.load([makeSound("bgm", "a.mid", 1)], "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      createWorker: createMockWorker,
    });

    // 1. Looping play streams 2-pass buffer via Worker, caches it, and replays from cache without re-rendering
    audio.play(0, true);
    await waitMacrotasks(25);
    expect(streamStarts.length).toBe(1);
    expect(streamStarts[0]!.loop).toBe(true);
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);
    const loopSrc = ctx.bufferSources[0]!;
    expect(loopSrc.loop).toBe(true);
    expect(loopSrc.loopStart).toBeGreaterThan(0);
    expect(loopSrc.loopEnd).toBeCloseTo(loopSrc.loopStart * 2, 5);
    expect(loopSrc.started).toEqual([{ when: 0, offset: undefined, duration: undefined }]);

    const refLoop = renderMidiLoopToPcm(parsedTiny, sf, ctx.sampleRate);
    expect(loopSrc.buffer!.length).toBe(refLoop.left.length);
    const loopL = loopSrc.buffer!.getChannelData(0);
    const loopR = loopSrc.buffer!.getChannelData(1);
    for (let i = 0; i < refLoop.left.length; i++) {
      expect(loopL[i]).toBe(refLoop.left[i]);
      expect(loopR[i]).toBe(refLoop.right[i]);
    }

    // Replaying loop hits cache synchronously with zero new Worker streamStart calls
    audio.play(0, true);
    expect(streamStarts.length).toBe(1);
    expect(audio.isWaiting()).toBe(false);

    // 2. One-shot play on the same MIDI streams 1 pass + full 2.0 s release/effect tail (NOT truncated pass 1!)
    const beforeOneShotSources = ctx.bufferSources.length;
    audio.play(0, false);
    // Chunk 0 (0.5 s) arrives immediately and releases isWaiting before chunks 1..N finish!
    await flushMicrotasks(60);
    expect(streamStarts.length).toBe(2);
    expect(streamStarts[1]).toEqual({ loop: false, tailSec: MIDI_TAIL_SEC });
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);

    // Wait for remaining Worker chunks to finish assembling the full cached one-shot AudioBuffer
    await waitMacrotasks(40);
    const oneShotSources = ctx.bufferSources.slice(beforeOneShotSources);
    expect(oneShotSources.length).toBeGreaterThanOrEqual(2);
    // Final scheduled source plays the rest of the full one-shot buffer with exact tail
    const finalTailSrc = oneShotSources[oneShotSources.length - 1]!;
    expect(finalTailSrc.loop).toBe(false);

    // Verify exact bit-for-bit sample parity with BOTH renderMidiToPcm(..., 2.0, 1) AND AudioWorklet one-shot
    const refOneShot = renderMidiToPcm(parsedTiny, sf, ctx.sampleRate, MIDI_TAIL_SEC, 1);
    expect(finalTailSrc.buffer!.length).toBe(refOneShot.left.length);
    expect(finalTailSrc.buffer!.duration).toBeGreaterThan(parsedTiny.duration + 1.9);

    const workletHost = createMockMidiWorkletHost(ctx.sampleRate);
    workletHost.registerFromScript(createMidiWorkletScript());
    workletHost.createNode("gm-midi-bank").port.postMessage({ type: "loadSf2", buffer: sfBytes.slice().buffer });
    const wVoice = workletHost.createNode("gm-midi-voice", {
      processorOptions: { midi: parsedTiny, loop: false, tailSec: MIDI_TAIL_SEC },
    });
    const wL = new Float32Array(refOneShot.left.length);
    const wR = new Float32Array(refOneShot.left.length);
    const qL = new Float32Array(128);
    const qR = new Float32Array(128);
    for (let pos = 0; pos < refOneShot.left.length; pos += 128) {
      wVoice.processor.process([], [[qL, qR]]);
      const n = Math.min(128, refOneShot.left.length - pos);
      wL.set(qL.subarray(0, n), pos);
      wR.set(qR.subarray(0, n), pos);
    }

    const assembledL = finalTailSrc.buffer!.getChannelData(0);
    const assembledR = finalTailSrc.buffer!.getChannelData(1);
    let mismatches = 0;
    for (let i = 0; i < refOneShot.left.length; i++) {
      if (
        !Number.isFinite(assembledL[i]!) ||
        !Number.isFinite(assembledR[i]!) ||
        assembledL[i] !== refOneShot.left[i] ||
        assembledR[i] !== refOneShot.right[i] ||
        assembledL[i] !== wL[i] ||
        assembledR[i] !== wR[i]
      ) {
        mismatches++;
      }
    }
    expect(mismatches).toBe(0);

    // Replaying one-shot now hits the cached one-shot buffer synchronously (zero new Worker calls)
    const beforeCachedPlay = ctx.bufferSources.length;
    audio.play(0, false);
    expect(streamStarts.length).toBe(2);
    expect(audio.isWaiting()).toBe(false);
    const cachedSrc = ctx.bufferSources[beforeCachedPlay]!;
    expect(cachedSrc.buffer).toBe(finalTailSrc.buffer);
    expect(cachedSrc.loop).toBe(false);
    expect(cachedSrc.started).toEqual([{ when: 0, offset: undefined, duration: undefined }]);
    // When onended fires on the one-shot source, isPlaying becomes false
    cachedSrc.onended?.();
    expect(audio.isPlaying(0)).toBe(false);
    audio.close();
  });

  it("streams a multi-second game MIDI in chunks in the Worker fallback with bit-identical samples and immediate chunk-0 release", async () => {
    const sf = parseSoundFont(sfBytes);
    const keitaBytes = new Uint8Array(readFileSync(join(ROOT, GAME_MIDIS[4].path)));
    const parsedKeita = parseMidi(keitaBytes);
    const sr = 22050;
    const ctx = new MockWebAudioContext(false);
    (ctx as { sampleRate: number }).sampleRate = sr;

    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
      return Promise.resolve(makeBytesResponse(keitaBytes));
    }) as typeof fetch;

    let chunksDelivered = 0;
    let sawDone = false;
    const createMockWorker = (script: string) => {
      const mockSelf: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (msg: any) => void } = {
        onmessage: null,
        postMessage(msg: any) {
          if (msg?.type === "streamChunk") {
            chunksDelivered++;
            if (msg.done) sawDone = true;
          }
          worker.onmessage?.({ data: msg });
        },
      };
      const worker = {
        onmessage: null as ((ev: { data: any }) => void) | null,
        onerror: null as ((ev: any) => void) | null,
        postMessage(msg: any) {
          mockSelf.onmessage?.({ data: msg });
        },
        terminate() {},
      };
      new Function("self", script)(mockSelf);
      return worker as unknown as Worker;
    };

    const audio = await WebAudio.load([makeSound("keita", "sndKeita.mid", 1)], "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      createWorker: createMockWorker,
    });

    audio.play(0, true);
    // Wait for only microtasks: chunk 0 (0.5 s) finishes synchronously on streamStart and unblocks isWaiting()
    // BEFORE the remaining chunks (~24 s of 2-pass PCM) are rendered on subsequent macrotasks!
    await flushMicrotasks(60);
    expect(chunksDelivered).toBe(1);
    expect(sawDone).toBe(false);
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);
    expect(ctx.bufferSources.length).toBe(1);
    expect(ctx.bufferSources[0]!.buffer!.length).toBe(Math.round(0.5 * sr));

    // Let all remaining streaming chunks complete
    const deadline = performance.now() + 5000;
    while (!sawDone && performance.now() < deadline) {
      await new Promise((r) => setTimeout(r, 15));
    }
    expect(sawDone).toBe(true);
    expect(chunksDelivered).toBeGreaterThan(2);

    // Final looping node uses the assembled 2-pass buffer with bit-exact parity to renderMidiLoopToPcm
    const refLoop = renderMidiLoopToPcm(parsedKeita, sf, sr);
    const loopNode = ctx.bufferSources[ctx.bufferSources.length - 1]!;
    expect(loopNode.loop).toBe(true);
    expect(loopNode.loopStart).toBeCloseTo(refLoop.loopStartFrame / sr, 6);
    expect(loopNode.loopEnd).toBeCloseTo(refLoop.loopEndFrame / sr, 6);
    expect(loopNode.buffer!.length).toBe(refLoop.left.length);
    const gotL = loopNode.buffer!.getChannelData(0);
    const gotR = loopNode.buffer!.getChannelData(1);
    let mismatches = 0;
    for (let i = 0; i < refLoop.left.length; i++) {
      if (
        !Number.isFinite(gotL[i]!) ||
        !Number.isFinite(gotR[i]!) ||
        gotL[i] !== refLoop.left[i] ||
        gotR[i] !== refLoop.right[i]
      ) {
        mismatches++;
      }
    }
    expect(mismatches).toBe(0);
    audio.close();
  }, 15_000);

  it("produces bit-exact worklet samples for one-shot and looping in the no-Worker main-thread fallback", async () => {
    const sf = parseSoundFont(sfBytes);
    const parsedTiny = parseMidi(tinyMidiBytes);
    const ctx = new MockWebAudioContext(false); // no audioWorklet
    const mockFetch = ((url: string | URL | Request) => {
      const s = String(url);
      if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
      return Promise.resolve(makeBytesResponse(tinyMidiBytes));
    }) as typeof fetch;

    const audio = await WebAudio.load([makeSound("sfx", "a.mid", 0)], "/pack/", {
      context: ctx as unknown as AudioContext,
      fetch: mockFetch,
      createWorker: null, // Worker disabled -> main-thread fallback
    });

    audio.play(0, false);
    await flushMicrotasks(60);
    expect(audio.isWaiting()).toBe(false);
    expect(audio.isPlaying(0)).toBe(true);
    expect(ctx.bufferSources.length).toBe(1);
    const refOneShot = renderMidiToPcm(parsedTiny, sf, ctx.sampleRate, MIDI_TAIL_SEC, 1);
    const buf = ctx.bufferSources[0]!.buffer!;
    expect(buf.length).toBe(refOneShot.left.length);
    const l = buf.getChannelData(0);
    const r = buf.getChannelData(1);
    for (let i = 0; i < refOneShot.left.length; i++) {
      expect(l[i]).toBe(refOneShot.left[i]);
      expect(r[i]).toBe(refOneShot.right[i]);
    }
    audio.close();
  });

  it("aborts stalled SoundFont and MIDI fetches after timeout, retries once, logs warnings naming URLs, and settles pending state cleanly", async () => {
    expect(DEFAULT_MIDI_STALL_TIMEOUT_MS).toBe(5000);
    expect(DEFAULT_MIDI_MAX_RETRIES).toBe(1);

    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => {
      warnings.push(args.map((a) => String(a)).join(" "));
    };

    try {
      // 1. Hung MIDI fetch: aborts on stall, retries once (2 requests), warns with URL, settles isPlaying -> false
      {
        const ctx = new MockWebAudioContext(true);
        let midiReqs = 0;
        const mockFetch = ((url: string | URL | Request, init?: RequestInit) => {
          const s = String(url);
          if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
          midiReqs++;
          return new Promise<Response>((_res, rej) => {
            init?.signal?.addEventListener("abort", () => rej(init.signal?.reason ?? new Error("aborted")), { once: true });
          });
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "hung.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          midiStallTimeoutMs: 35,
          midiMaxRetries: 1,
          midiHoldTimeoutMs: 5000,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        expect(audio.isWaiting()).toBe(true);
        expect(audio.isPlaying(0)).toBe(true);

        await new Promise((r) => setTimeout(r, 150));
        expect(midiReqs).toBe(2);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/pack/sounds/hung.mid"))).toBe(true);
        audio.close();
      }

      // 2. Hung SoundFont fetch: aborts on stall, retries once (2 requests), warns with SF2 URL, settles isPlaying -> false
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let sfReqs = 0;
        const mockFetch = ((url: string | URL | Request, init?: RequestInit) => {
          const s = String(url);
          if (s.endsWith(".sf2")) {
            sfReqs++;
            return new Promise<Response>((_res, rej) => {
              init?.signal?.addEventListener("abort", () => rej(init.signal?.reason ?? new Error("aborted")), { once: true });
            });
          }
          return Promise.resolve(makeBytesResponse(tinyMidiBytes));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "ok.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          soundfontUrl: "/assets/custom.sf2",
          midiStallTimeoutMs: 35,
          midiMaxRetries: 1,
          midiHoldTimeoutMs: 5000,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        expect(audio.isWaiting()).toBe(true);
        expect(audio.isPlaying(0)).toBe(true);

        await new Promise((r) => setTimeout(r, 150));
        expect(sfReqs).toBe(2);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/assets/custom.sf2"))).toBe(true);
        audio.close();
      }

      // 3. Transient stall on attempt 1 + success on retry attempt 2 -> plays cleanly
      {
        const ctx = new MockWebAudioContext(true);
        let midiReqs = 0;
        const mockFetch = ((url: string | URL | Request, init?: RequestInit) => {
          const s = String(url);
          if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
          midiReqs++;
          if (midiReqs === 1) {
            return new Promise<Response>((_res, rej) => {
              init?.signal?.addEventListener("abort", () => rej(init.signal?.reason ?? new Error("aborted")), { once: true });
            });
          }
          return Promise.resolve(makeBytesResponse(tinyMidiBytes));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "flaky.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          midiStallTimeoutMs: 35,
          midiMaxRetries: 1,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 120));
        expect(midiReqs).toBe(2);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.workletNodes.filter((n) => n.name === "gm-midi-voice").length).toBe(1);
        audio.close();
      }

      // 4. Non-retryable 404 fails on attempt 1 (no retry), warns with URL, settles isPlaying -> false
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let midiReqs = 0;
        const mockFetch = ((url: string | URL | Request) => {
          const s = String(url);
          if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
          midiReqs++;
          return Promise.resolve(new Response(null, { status: 404 }));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "missing.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          midiStallTimeoutMs: 50,
          midiMaxRetries: 1,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await waitMacrotasks(30);
        expect(midiReqs).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/pack/sounds/missing.mid"))).toBe(true);
        audio.close();
      }

      // 5. Slow chunked stream making steady progress resets the stall timer and succeeds
      {
        const ctx = new MockWebAudioContext(true);
        const mockFetch = ((url: string | URL | Request) => {
          const s = String(url);
          if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
          const part1 = tinyMidiBytes.subarray(0, Math.floor(tinyMidiBytes.length / 2));
          const part2 = tinyMidiBytes.subarray(Math.floor(tinyMidiBytes.length / 2));
          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              await new Promise((r) => setTimeout(r, 25));
              controller.enqueue(part1);
              await new Promise((r) => setTimeout(r, 25));
              controller.enqueue(part2);
              controller.close();
            },
          });
          return Promise.resolve(new Response(stream, { status: 200 }));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "slow.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          midiStallTimeoutMs: 40, // total stream time ~50 ms > 40 ms, but each gap ~25 ms < 40 ms
          midiMinBytesPerSec: 0, // tiny 40-byte MIDI: test stall-timer reset specifically
          midiMaxRetries: 0,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 120));
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.workletNodes.filter((n) => n.name === "gm-midi-voice").length).toBe(1);
        audio.close();
      }

      // 6. Worklet init timeout falls back cleanly instead of hanging pendingMidi
      {
        const ctx = new MockWebAudioContext(true);
        const mockFetch = ((url: string | URL | Request) => {
          const s = String(url);
          if (s.endsWith(".sf2")) return Promise.resolve(makeBytesResponse(sfBytes));
          return Promise.resolve(makeBytesResponse(tinyMidiBytes));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("bgm", "a.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          midiInitTimeoutMs: 30,
          createWorker: null,
          createWorkletNode: (_c, name) => {
            // Mock gm-midi-bank that never replies "ready"
            return {
              port: { onmessage: null, postMessage() {} },
              connect() {},
              disconnect() {},
              name,
            } as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 100));
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("never throws or rejects unhandled after close() or on a closed AudioContext", async () => {
    const rejections: unknown[] = [];
    const onRejection = (reason: unknown) => rejections.push(reason);
    process.on("unhandledRejection", onRejection);

    // Simulate browser window/document listeners so unlock & visibilitychange are exercised too
    const winListeners = new Map<string, Set<() => void>>();
    const docListeners = new Map<string, Set<() => void>>();
    const fakeWin = {
      addEventListener(type: string, fn: () => void) {
        let set = winListeners.get(type);
        if (!set) winListeners.set(type, (set = new Set()));
        set.add(fn);
      },
      removeEventListener(type: string, fn: () => void) {
        winListeners.get(type)?.delete(fn);
      },
    };
    const fakeDoc = {
      hidden: false,
      addEventListener(type: string, fn: () => void) {
        let set = docListeners.get(type);
        if (!set) docListeners.set(type, (set = new Set()));
        set.add(fn);
      },
      removeEventListener(type: string, fn: () => void) {
        docListeners.get(type)?.delete(fn);
      },
    };
    const origWindow = (globalThis as any).window;
    const origDocument = (globalThis as any).document;
    (globalThis as any).window = fakeWin;
    (globalThis as any).document = fakeDoc;

    try {
      const ctx = new MockWebAudioContext(true);
      const sfGate = createDeferred<Response>();
      const midiGate = createDeferred<Response>();
      const mockFetch = ((url: string | URL | Request) => {
        const s = String(url);
        if (s.endsWith(".sf2")) return sfGate.promise;
        if (s.endsWith(".mid")) return midiGate.promise;
        return Promise.resolve(new Response(new ArrayBuffer(64), { status: 200 }));
      }) as typeof fetch;

      // Make resume/suspend/close reject with InvalidStateError even before detach fires (simulating Chrome's race)
      let rejectResumeOnClose = false;
      ctx.resume = async () => {
        if (rejectResumeOnClose || ctx.state === "closed") {
          throw new DOMException("AudioContext is closed.", "InvalidStateError");
        }
        ctx.state = "running";
      };
      ctx.suspend = async () => {
        if (rejectResumeOnClose || ctx.state === "closed") {
          throw new DOMException("AudioContext is closed.", "InvalidStateError");
        }
        ctx.state = "suspended";
      };

      const audio = await WebAudio.load(
        [makeSound("bgm", "title.mid", 1), makeSound("sfx", "beep.wav", 0)],
        "/pack/",
        {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          createWorkletNode: (_c, name, opts) => {
            if (ctx.state === "closed") throw new DOMException("AudioContext is closed.", "InvalidStateError");
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        },
      );

      // Trigger unlock & visibilitychange while resume/suspend reject with InvalidStateError
      rejectResumeOnClose = true;
      for (const fn of [...(winListeners.get("keydown") ?? [])]) fn();
      for (const fn of [...(winListeners.get("pointerdown") ?? [])]) fn();
      fakeDoc.hidden = true;
      for (const fn of [...(docListeners.get("visibilitychange") ?? [])]) fn();
      fakeDoc.hidden = false;
      for (const fn of [...(docListeners.get("visibilitychange") ?? [])]) fn();

      // Start both a WAV voice and a pending MIDI play, then close()
      audio.play(1, false);
      audio.play(0, true);
      expect(audio.isPlaying(1)).toBe(true);
      expect(audio.isPlaying(0)).toBe(true);
      const wavSrc = ctx.bufferSources[0]!;

      audio.close();
      // Calling close() a second time is safe
      audio.close();

      // Listeners were detached on close()
      expect(winListeners.get("keydown")?.size ?? 0).toBe(0);
      expect(winListeners.get("pointerdown")?.size ?? 0).toBe(0);
      expect(docListeners.get("visibilitychange")?.size ?? 0).toBe(0);

      // Every public method called after close() is a clean no-op
      expect(() => audio.play(0, true)).not.toThrow();
      expect(() => audio.play(1, false)).not.toThrow();
      expect(() => audio.stop(0)).not.toThrow();
      expect(() => audio.stopAll()).not.toThrow();
      expect(() => audio.setVolume(0, 0.5)).not.toThrow();
      expect(() => audio.setDefer(() => true)).not.toThrow();
      expect(audio.isWaiting()).toBe(false);
      expect(audio.isPlaying(0)).toBe(false);
      expect(audio.isPlaying(1)).toBe(false);

      // Late callbacks and late fetch resolutions/rejections after close() do not throw or reject unhandled
      wavSrc.onended?.();
      sfGate.resolve(makeBytesResponse(sfBytes));
      midiGate.reject(new Error("late network error"));
      await waitMacrotasks(30);

      // Also test external context closure while playing MIDI via worklet
      const ctx2 = new MockWebAudioContext(true);
      const audio2 = await WebAudio.load([makeSound("bgm", "title.mid", 1)], "/pack/", {
        context: ctx2 as unknown as AudioContext,
        fetch: ((url: string | URL | Request) =>
          Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : tinyMidiBytes))) as typeof fetch,
        createWorkletNode: (_c, name, opts) => {
          if (ctx2.state === "closed") throw new DOMException("AudioContext is closed.", "InvalidStateError");
          const node = ctx2.workletHost.createNode(name, opts);
          ctx2.workletNodes.push(node);
          return node as unknown as AudioWorkletNode;
        },
      });
      ctx2.state = "closed";
      audio2.play(0, true);
      await waitMacrotasks(20);
      expect(audio2.isPlaying(0)).toBe(false);
      expect(audio2.isWaiting()).toBe(false);
      audio2.close();

      await waitMacrotasks(20);
      expect(rejections).toEqual([]);
    } finally {
      process.off("unhandledRejection", onRejection);
      if (origWindow === undefined) delete (globalThis as any).window;
      else (globalThis as any).window = origWindow;
      if (origDocument === undefined) delete (globalThis as any).document;
      else (globalThis as any).document = origDocument;
    }
  });
});

describe("Bounded audio startup and MIDI setup settlement (independent of hold release)", () => {
  const sfBytes = new Uint8Array(readFileSync(SF2_PATH));
  const keitaBytes = new Uint8Array(readFileSync(join(ROOT, GAME_MIDIS[4].path)));
  const tinyMidiBytes = makeSyntheticMidi(480, 500_000, [
    { delta: 0, bytes: [0x90, 60, 100] },
    { delta: 240, bytes: [0x80, 60, 0] },
  ]);

  const makeSound = (name: string, file: string, kind: number, effects = 0): PackSound => ({
    name,
    kind,
    volume: 1,
    pan: 0,
    effects,
    file,
  });

  function makeBytesResponse(bytes: Uint8Array): Response {
    const copy = bytes.slice();
    return new Response(copy.buffer, { status: 200 });
  }

  function createWorkingMockWorker(script: string) {
    const mockSelf: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (msg: any) => void } = {
      onmessage: null,
      postMessage(msg: any) {
        worker.onmessage?.({ data: msg });
      },
    };
    const worker = {
      onmessage: null as ((ev: { data: any }) => void) | null,
      onerror: null as ((ev: any) => void) | null,
      onmessageerror: null as ((ev: any) => void) | null,
      terminated: false,
      postMessage(msg: any) {
        mockSelf.onmessage?.({ data: msg });
      },
      terminate() {
        this.terminated = true;
      },
    };
    new Function("self", script)(mockSelf);
    return worker;
  }

  it("exposes principled default timeout and throughput limits for startup and MIDI setup", () => {
    expect(DEFAULT_AUDIO_MIN_BYTES_PER_SEC).toBe(8192);
    expect(DEFAULT_SOUND_STALL_TIMEOUT_MS).toBe(5000);
    expect(DEFAULT_SOUND_MAX_RETRIES).toBe(1);
    expect(DEFAULT_SOUND_DECODE_TIMEOUT_MS).toBe(10_000);
    expect(DEFAULT_FLANGER_WORKLET_TIMEOUT_MS).toBe(5000);
    expect(DEFAULT_MIDI_STALL_TIMEOUT_MS).toBe(5000);
    expect(DEFAULT_MIDI_MAX_RETRIES).toBe(1);
    expect(DEFAULT_MIDI_WORKLET_TIMEOUT_MS).toBe(5000);
    expect(DEFAULT_MIDI_INIT_TIMEOUT_MS).toBe(10_000);
    expect(DEFAULT_MIDI_CHUNK_TIMEOUT_MS).toBe(5000);
  });

  it("settles never-settling MIDI AudioWorklet registration, falls back to Worker then main thread, or fails once cleanly", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const okFetch = ((url: string | URL | Request) =>
      Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : tinyMidiBytes))) as typeof fetch;

    try {
      // 1. addModule never settles + working Worker -> times out, warns, falls back once to Worker, plays cleanly
      {
        warnings.length = 0;
        let addModuleCalls = 0;
        let workerCreates = 0;
        const ctx = new MockWebAudioContext(true);
        ctx.audioWorklet = {
          addModule: () => {
            addModuleCalls++;
            return new Promise<void>(() => {});
          },
        };
        const audio = await WebAudio.load([makeSound("bgm", "title.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000, // far larger than test wait -> hold cannot release it
          midiWorkletTimeoutMs: 25,
          createWorker: (script) => {
            workerCreates++;
            return createWorkingMockWorker(script) as unknown as Worker;
          },
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 90));
        expect(addModuleCalls).toBe(1);
        expect(workerCreates).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBeGreaterThanOrEqual(1);
        expect(warnings.some((w) => w.includes("AudioWorklet"))).toBe(true);

        // Second play uses cached fallback directly without re-calling addModule or creating another Worker
        audio.play(0, true);
        expect(addModuleCalls).toBe(1);
        expect(workerCreates).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        audio.close();
      }

      // 2. addModule never settles + Worker disabled + main-thread createBuffer throws -> fails once cleanly
      {
        warnings.length = 0;
        let addModuleCalls = 0;
        let createBufferCalls = 0;
        const ctx = new MockWebAudioContext(true);
        ctx.audioWorklet = {
          addModule: () => {
            addModuleCalls++;
            return new Promise<void>(() => {});
          },
        };
        ctx.createBuffer = () => {
          createBufferCalls++;
          throw new Error("createBuffer unavailable");
        };
        const audio = await WebAudio.load([makeSound("bgm", "title.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          midiWorkletTimeoutMs: 25,
          createWorker: null,
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 90));
        expect(addModuleCalls).toBe(1);
        expect(createBufferCalls).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("AudioWorklet"))).toBe(true);
        expect(warnings.some((w) => w.includes("/pack/sounds/title.mid"))).toBe(true);

        // Subsequent play fails immediately without re-running addModule or main-thread render
        audio.play(0, true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(addModuleCalls).toBe(1);
        expect(createBufferCalls).toBe(1);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("handles Worker creation throw, Worker init timeout, and corrupt SoundFont parse across all routes once", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const okFetch = ((url: string | URL | Request) =>
      Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : tinyMidiBytes))) as typeof fetch;

    try {
      // 1. Worker creation throws synchronously -> warns, falls back once to main-thread PCM
      {
        warnings.length = 0;
        let workerAttempts = 0;
        const ctx = new MockWebAudioContext(false);
        const audio = await WebAudio.load([makeSound("bgm", "a.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          createWorker: () => {
            workerAttempts++;
            throw new Error("CSP blocked Worker");
          },
        });

        audio.play(0, true);
        await waitMacrotasks(30);
        expect(workerAttempts).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);
        expect(warnings.some((w) => w.includes("Worker"))).toBe(true);
        audio.close();
      }

      // 2. Worker never replies sf2Ready -> times out, terminates Worker, falls back once to main-thread PCM
      {
        warnings.length = 0;
        let terminated = false;
        const ctx = new MockWebAudioContext(false);
        const audio = await WebAudio.load([makeSound("bgm", "a.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          midiInitTimeoutMs: 25,
          createWorker: () =>
            ({
              onmessage: null,
              onerror: null,
              onmessageerror: null,
              postMessage() {},
              terminate() {
                terminated = true;
              },
            }) as unknown as Worker,
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 80));
        expect(terminated).toBe(true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);
        expect(warnings.some((w) => w.includes("timed out"))).toBe(true);
        audio.close();
      }

      // 3. Corrupt SoundFont bytes fail AudioWorklet -> Worker -> main thread once, then settle midiMode="failed"
      {
        warnings.length = 0;
        let workerCreates = 0;
        const corruptSf = new Uint8Array([0x00, 0x01, 0x02, 0x03, 0x04]);
        const corruptFetch = ((url: string | URL | Request) =>
          Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? corruptSf : tinyMidiBytes))) as typeof fetch;
        const ctx = new MockWebAudioContext(true);
        const audio = await WebAudio.load([makeSound("bgm", "a.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: corruptFetch,
          soundfontUrl: "/assets/bad.sf2",
          midiHoldTimeoutMs: 60_000,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
          createWorker: (script) => {
            workerCreates++;
            return createWorkingMockWorker(script) as unknown as Worker;
          },
        });

        audio.play(0, true);
        await waitMacrotasks(30);
        expect(workerCreates).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/assets/bad.sf2"))).toBe(true);

        // Second play fails immediately without re-trying worklet, Worker, or parse
        const warnCount = warnings.length;
        audio.play(0, true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(workerCreates).toBe(1);
        expect(warnings.length).toBe(warnCount);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("settles missing Worker first chunk (recovers via main thread, fails cleanly if main thread fails, and cancels on stop)", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const okFetch = ((url: string | URL | Request) =>
      Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : tinyMidiBytes))) as typeof fetch;

    const makeSilentStreamWorker = () => {
      const state = { terminated: false, streamStarts: 0, streamCancels: 0 };
      const worker = {
        onmessage: null as ((ev: { data: any }) => void) | null,
        onerror: null as ((ev: any) => void) | null,
        onmessageerror: null as ((ev: any) => void) | null,
        postMessage(msg: any) {
          if (msg?.type === "loadSf2") {
            queueMicrotask(() => this.onmessage?.({ data: { type: "sf2Ready" } }));
          } else if (msg?.type === "streamStart") {
            state.streamStarts++;
            // Intentionally never emits streamChunk
          } else if (msg?.type === "streamCancel") {
            state.streamCancels++;
          }
        },
        terminate() {
          state.terminated = true;
        },
      };
      return { worker, state };
    };

    try {
      // 1. Missing first chunk -> times out, warns with URL, retires Worker, recovers once via main-thread PCM
      {
        warnings.length = 0;
        const { worker, state } = makeSilentStreamWorker();
        const ctx = new MockWebAudioContext(false);
        const audio = await WebAudio.load([makeSound("bgm", "stall0.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          midiChunkTimeoutMs: 30,
          createWorker: () => worker as unknown as Worker,
        });

        audio.play(0, true);
        await flushMicrotasks(30);
        expect(state.streamStarts).toBe(1);
        expect(audio.isWaiting()).toBe(true);
        expect(audio.isPlaying(0)).toBe(true);

        await new Promise((r) => setTimeout(r, 80));
        expect(state.terminated).toBe(true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);
        expect(warnings.some((w) => w.includes("/pack/sounds/stall0.mid") && w.includes("first chunk"))).toBe(true);
        audio.close();
      }

      // 2. Missing first chunk AND main-thread fallback also fails -> settles cleanly to not waiting, not playing
      {
        warnings.length = 0;
        const { worker, state } = makeSilentStreamWorker();
        const ctx = new MockWebAudioContext(false);
        ctx.createBuffer = () => {
          throw new Error("no AudioBuffer");
        };
        const audio = await WebAudio.load([makeSound("bgm", "stall0fail.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          midiChunkTimeoutMs: 30,
          createWorker: () => worker as unknown as Worker,
        });

        audio.play(0, true);
        await new Promise((r) => setTimeout(r, 80));
        expect(state.terminated).toBe(true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/pack/sounds/stall0fail.mid"))).toBe(true);
        audio.close();
      }

      // 3. Cancellation via stop() while awaiting missing first chunk clears state and cancels Worker stream immediately
      {
        warnings.length = 0;
        const { worker, state } = makeSilentStreamWorker();
        const ctx = new MockWebAudioContext(false);
        const audio = await WebAudio.load([makeSound("bgm", "cancel0.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          midiHoldTimeoutMs: 60_000,
          midiChunkTimeoutMs: 40,
          createWorker: () => worker as unknown as Worker,
        });

        audio.play(0, true);
        await flushMicrotasks(40);
        expect(state.streamStarts).toBe(1);
        expect(audio.isWaiting()).toBe(true);
        expect(audio.isPlaying(0)).toBe(true);

        audio.stop(0);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(state.streamCancels).toBe(1);

        // Even after chunk timeout elapses, cancelled play never warns, terminates Worker, or starts fallback
        await new Promise((r) => setTimeout(r, 90));
        expect(state.terminated).toBe(false);
        expect(ctx.bufferSources.length).toBe(0);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings).toEqual([]);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("settles missing Worker later chunk (recovers seamlessly via main thread or stops voice cleanly on fallback failure)", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const keitaFetch = ((url: string | URL | Request) =>
      Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : keitaBytes))) as typeof fetch;

    const createOneChunkThenStallWorker = (script: string) => {
      const state = { chunksSent: 0, terminated: false };
      const mockSelf: { onmessage: ((ev: { data: any }) => void) | null; postMessage: (msg: any) => void } = {
        onmessage: null,
        postMessage(msg: any) {
          if (msg?.type === "streamChunk") {
            if (state.chunksSent > 0) return; // drop chunk 1+ forever
            state.chunksSent++;
          }
          worker.onmessage?.({ data: msg });
        },
      };
      const worker = {
        onmessage: null as ((ev: { data: any }) => void) | null,
        onerror: null as ((ev: any) => void) | null,
        onmessageerror: null as ((ev: any) => void) | null,
        postMessage(msg: any) {
          mockSelf.onmessage?.({ data: msg });
        },
        terminate() {
          state.terminated = true;
        },
      };
      new Function("self", script)(mockSelf);
      return { worker, state };
    };

    try {
      // 1. Chunk 0 arrives, chunk 1 never arrives -> times out, warns with URL, retires Worker, schedules main-thread tail
      {
        warnings.length = 0;
        let stateRef: { chunksSent: number; terminated: boolean } | null = null;
        const ctx = new MockWebAudioContext(false);
        (ctx as { sampleRate: number }).sampleRate = 22050;
        const audio = await WebAudio.load([makeSound("keita", "sndKeita.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: keitaFetch,
          midiHoldTimeoutMs: 60_000,
          midiChunkTimeoutMs: 40,
          createWorker: (script) => {
            const w = createOneChunkThenStallWorker(script);
            stateRef = w.state;
            return w.worker as unknown as Worker;
          },
        });

        audio.play(0, true);
        await flushMicrotasks(60);
        expect(stateRef!.chunksSent).toBe(1);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);

        // Wait for later-chunk timeout to trigger recovery via main-thread fallback
        await new Promise((r) => setTimeout(r, 150));
        expect(stateRef!.terminated).toBe(true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(2);
        const tailSrc = ctx.bufferSources[1]!;
        expect(tailSrc.loop).toBe(true);
        expect(tailSrc.loopStart).toBeGreaterThan(0);
        expect(tailSrc.started[0]!.offset).toBeCloseTo(0.5, 4);
        expect(warnings.some((w) => w.includes("/pack/sounds/sndKeita.mid") && w.includes("chunk 1"))).toBe(true);
        audio.close();
      }

      // 2. Chunk 0 arrives, chunk 1 never arrives AND main-thread fallback fails -> stops voice immediately so isPlaying=false
      {
        warnings.length = 0;
        let stateRef: { chunksSent: number; terminated: boolean } | null = null;
        const ctx = new MockWebAudioContext(false);
        (ctx as { sampleRate: number }).sampleRate = 22050;
        const origCreateBuffer = ctx.createBuffer.bind(ctx);
        let buffersCreated = 0;
        ctx.createBuffer = (channels: number, length: number, sampleRate: number) => {
          buffersCreated++;
          // Allow chunk 0 buffer creation, then fail main-thread fallback buffer creation
          if (buffersCreated > 1) throw new Error("fallback buffer failed");
          return origCreateBuffer(channels, length, sampleRate);
        };
        const audio = await WebAudio.load([makeSound("keita", "sndKeita.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: keitaFetch,
          midiHoldTimeoutMs: 60_000,
          midiChunkTimeoutMs: 40,
          createWorker: (script) => {
            const w = createOneChunkThenStallWorker(script);
            stateRef = w.state;
            return w.worker as unknown as Worker;
          },
        });

        audio.play(0, true);
        await flushMicrotasks(60);
        expect(stateRef!.chunksSent).toBe(1);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);

        await new Promise((r) => setTimeout(r, 150));
        expect(stateRef!.terminated).toBe(true);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(ctx.bufferSources[0]!.stopped).toBe(true);
        expect(warnings.some((w) => w.includes("/pack/sounds/sndKeita.mid"))).toBe(true);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("falls back when MIDI AudioWorklet voice creation fails and settles on worklet voice error", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const okFetch = ((url: string | URL | Request) =>
      Promise.resolve(makeBytesResponse(String(url).endsWith(".sf2") ? sfBytes : tinyMidiBytes))) as typeof fetch;

    try {
      // 1. gm-midi-bank succeeds, gm-midi-voice throws -> warns and recovers via fallback
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        const audio = await WebAudio.load([makeSound("bgm", "voicefail.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          createWorker: null,
          createWorkletNode: (_c, name, opts) => {
            if (name === "gm-midi-voice") throw new Error("voice processor missing");
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await waitMacrotasks(30);
        expect(audio.isWaiting()).toBe(false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(ctx.bufferSources.length).toBe(1);
        expect(warnings.some((w) => w.includes("/pack/sounds/voicefail.mid"))).toBe(true);
        audio.close();
      }

      // 2. Worklet voice posts { type: "error" } -> logs warning and settles isPlaying -> false
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        const audio = await WebAudio.load([makeSound("bgm", "voiceerr.mid", 1)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: okFetch,
          createWorkletNode: (_c, name, opts) => {
            const node = ctx.workletHost.createNode(name, opts);
            ctx.workletNodes.push(node);
            return node as unknown as AudioWorkletNode;
          },
        });

        audio.play(0, true);
        await waitMacrotasks(30);
        expect(audio.isPlaying(0)).toBe(true);
        const voiceNode = ctx.workletNodes.find((n) => n.name === "gm-midi-voice")!;
        voiceNode.port.onmessage?.({ data: { type: "error", message: "synth error" } });
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.some((w) => w.includes("/pack/sounds/voiceerr.mid"))).toBe(true);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("bounds ordinary sound fetches on startup (stall retry, trickle abort, slow healthy link, 404) and never-settling decode", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    try {
      // 1. Stalled sound fetch (headers never arrive) retries once, warns with URL, starts with that sound silent while healthy sound plays
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let stalledReqs = 0;
        const mockFetch = ((url: string | URL | Request, init?: RequestInit) => {
          const s = String(url);
          if (s.includes("hung.wav")) {
            stalledReqs++;
            return new Promise<Response>((_res, rej) => {
              init?.signal?.addEventListener("abort", () => rej(init.signal?.reason ?? new Error("aborted")), {
                once: true,
              });
            });
          }
          return Promise.resolve(new Response(new Uint8Array(64), { status: 200 }));
        }) as typeof fetch;

        const audio = await WebAudio.load(
          [makeSound("stalled", "hung.wav", 0), makeSound("ok", "good.wav", 0)],
          "/pack/",
          {
            context: ctx as unknown as AudioContext,
            fetch: mockFetch,
            soundStallTimeoutMs: 35,
            soundMaxRetries: 1,
          },
        );

        expect(stalledReqs).toBe(2);
        expect(warnings.some((w) => w.includes("/pack/sounds/hung.wav"))).toBe(true);

        // Healthy sound plays; stalled sound is silent without spamming another warning
        const warnsAfterLoad = warnings.length;
        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(warnings.length).toBe(warnsAfterLoad);
        audio.play(1, false);
        expect(audio.isPlaying(1)).toBe(true);
        audio.close();
      }

      // 2. Trickling sound body aborts via minBytesPerSec, retries once, warns with URL; transient stall recovers on retry
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let trickleReqs = 0;
        let flakyReqs = 0;
        const timers: ReturnType<typeof setInterval>[] = [];
        const mockFetch = ((url: string | URL | Request, init?: RequestInit) => {
          const s = String(url);
          if (s.includes("trickle.wav")) {
            trickleReqs++;
            const stream = new ReadableStream<Uint8Array>({
              start(controller) {
                const iv = setInterval(() => {
                  if (init?.signal?.aborted) {
                    clearInterval(iv);
                    return;
                  }
                  try {
                    controller.enqueue(new Uint8Array(8).fill(1));
                  } catch {
                    clearInterval(iv);
                  }
                }, 15);
                timers.push(iv);
              },
            });
            return Promise.resolve(new Response(stream, { status: 200 }));
          }
          flakyReqs++;
          if (flakyReqs === 1) {
            return new Promise<Response>((_res, rej) => {
              init?.signal?.addEventListener("abort", () => rej(init.signal?.reason ?? new Error("aborted")), {
                once: true,
              });
            });
          }
          return Promise.resolve(new Response(new Uint8Array(64), { status: 200 }));
        }) as typeof fetch;

        const audio = await WebAudio.load(
          [makeSound("trickle", "trickle.wav", 0), makeSound("flaky", "flaky.wav", 0)],
          "/pack/",
          {
            context: ctx as unknown as AudioContext,
            fetch: mockFetch,
            soundStallTimeoutMs: 55,
            soundMinBytesPerSec: DEFAULT_AUDIO_MIN_BYTES_PER_SEC,
            soundMaxRetries: 1,
          },
        );
        for (const iv of timers) clearInterval(iv);

        expect(trickleReqs).toBe(2);
        expect(flakyReqs).toBe(2);
        expect(warnings.some((w) => w.includes("/pack/sounds/trickle.wav"))).toBe(true);
        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(false);
        audio.play(1, false);
        expect(audio.isPlaying(1)).toBe(true);
        audio.close();
      }

      // 3. Slow healthy link (~40 KB/s > 8 KiB/s floor, total duration > stallTimeoutMs) is waited for and plays cleanly
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let slowReqs = 0;
        const mockFetch = ((_url: string | URL | Request, init?: RequestInit) => {
          slowReqs++;
          const stream = new ReadableStream<Uint8Array>({
            async start(controller) {
              for (let i = 0; i < 6; i++) {
                if (init?.signal?.aborted) return;
                controller.enqueue(new Uint8Array(1024).fill(i + 1));
                await new Promise((r) => setTimeout(r, 25));
              }
              controller.close();
            },
          });
          return Promise.resolve(new Response(stream, { status: 200 }));
        }) as typeof fetch;

        const audio = await WebAudio.load([makeSound("slow", "slow.wav", 0)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: mockFetch,
          soundStallTimeoutMs: 65,
          soundMinBytesPerSec: DEFAULT_AUDIO_MIN_BYTES_PER_SEC,
          soundMaxRetries: 1,
        });

        expect(slowReqs).toBe(1);
        expect(warnings).toEqual([]);
        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(true);
        audio.close();
      }

      // 4. Non-retryable 404 fails on attempt 1 with URL warning; never-settling decodeAudioData times out and starts cleanly
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        let missingReqs = 0;
        let decodeCalls = 0;
        const origDecode = ctx.decodeAudioData.bind(ctx);
        ctx.decodeAudioData = () => {
          decodeCalls++;
          if (decodeCalls === 1) return new Promise<AudioBuffer>(() => {}); // hung decode on sound 1
          return origDecode();
        };
        const mockFetch = ((url: string | URL | Request) => {
          const s = String(url);
          if (s.includes("missing.ogg")) {
            missingReqs++;
            return Promise.resolve(new Response(null, { status: 404 }));
          }
          return Promise.resolve(new Response(new Uint8Array(64), { status: 200 }));
        }) as typeof fetch;

        const audio = await WebAudio.load(
          [
            makeSound("missing", "missing.ogg", 0),
            makeSound("stuckDecode", "stuck.mp3", 0),
            makeSound("healthy", "good.wav", 0),
          ],
          "/pack/",
          {
            context: ctx as unknown as AudioContext,
            fetch: mockFetch,
            soundDecodeTimeoutMs: 35,
            soundMaxRetries: 1,
          },
        );

        expect(missingReqs).toBe(1);
        expect(warnings.some((w) => w.includes("/pack/sounds/missing.ogg"))).toBe(true);
        expect(warnings.some((w) => w.includes("/pack/sounds/stuck.mp3"))).toBe(true);
        audio.play(0, false);
        audio.play(1, false);
        audio.play(2, false);
        expect(audio.isPlaying(0)).toBe(false);
        expect(audio.isPlaying(1)).toBe(false);
        expect(audio.isPlaying(2)).toBe(true);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });

  it("bounds flanger AudioWorklet registration and falls back to feedforward comb or dry output with warnings", async () => {
    const warnings: string[] = [];
    const origWarn = console.warn;
    console.warn = (...args: unknown[]) => warnings.push(args.map((a) => String(a)).join(" "));

    const wavFetch = ((_url: string | URL | Request) =>
      Promise.resolve(new Response(new Uint8Array(64), { status: 200 }))) as typeof fetch;

    try {
      // 1. Never-settling flanger addModule times out, warns with worklet URL, falls back to feedforward comb
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        ctx.audioWorklet = {
          addModule: () => new Promise<void>(() => {}),
        };
        let workletNodeCalls = 0;
        const audio = await WebAudio.load([makeSound("flanged", "hit.wav", 0, SE_FLANGER)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: wavFetch,
          flangerWorkletUrl: "/fx/flanger-worklet.js",
          flangerWorkletTimeoutMs: 30,
          createWorkletNode: () => {
            workletNodeCalls++;
            throw new Error("should not be called when worklet registration timed out");
          },
        });

        expect(warnings.some((w) => w.includes("/fx/flanger-worklet.js"))).toBe(true);
        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(workletNodeCalls).toBe(0);
        audio.close();
      }

      // 2. Flanger worklet registered, but createWorkletNode("dsfx-flanger") throws -> falls back to feedforward comb
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(true);
        ctx.audioWorklet = {
          addModule: async () => {},
        };
        const audio = await WebAudio.load([makeSound("flanged", "hit.wav", 0, SE_FLANGER)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: wavFetch,
          createWorkletNode: () => {
            throw new Error("dsfx-flanger unavailable");
          },
        });

        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(warnings.some((w) => w.includes("feedforward fallback"))).toBe(true);
        audio.close();
      }

      // 3. Effect chain construction throws (even fallback) -> warns and falls back to dry output
      {
        warnings.length = 0;
        const ctx = new MockWebAudioContext(false);
        ctx.createDelay = () => {
          throw new Error("DelayNode failed");
        };
        const audio = await WebAudio.load([makeSound("echoed", "hit.wav", 0, SE_ECHO)], "/pack/", {
          context: ctx as unknown as AudioContext,
          fetch: wavFetch,
        });

        audio.play(0, false);
        expect(audio.isPlaying(0)).toBe(true);
        expect(warnings.some((w) => w.includes("dry output"))).toBe(true);
        audio.close();
      }
    } finally {
      console.warn = origWarn;
    }
  });
});
