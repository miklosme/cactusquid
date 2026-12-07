import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import {
  buildEffectChain,
  createReverbImpulse,
  DSFX_DEFAULTS,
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
} from "./audio-fx.ts";
import { parseMidi, parseSoundFont, renderMidiToPcm } from "./midi.ts";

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

describe("MIDI parser and SoundFont synth", () => {
  const sf = parseSoundFont(new Uint8Array(readFileSync(SF2_PATH)));

  it("loads all 14 melodic presets and the percussion bank from gm-subset.sf2", () => {
    const expectedMelodic = [0, 4, 10, 11, 12, 37, 48, 56, 57, 60, 61, 66, 67, 73];
    for (const p of expectedMelodic) {
      expect(sf.presets.has(p)).toBe(true);
    }
    expect(sf.presets.has((128 << 7) | 0)).toBe(true);
    expect(sf.samples.length).toBeGreaterThan(100_000);
  });

  it("parses and renders Ted's sound1.mid to non-silent PCM of the exact duration", () => {
    const bytes = new Uint8Array(readFileSync(join(ROOT, "decompiled/ted-s-wet-adventure/dump/sounds/sound1.mid")));
    const parsed = parseMidi(bytes);
    expect(parsed.format).toBe(1);
    expect(parsed.ticksPerQuarter).toBe(960);
    // 27120 ticks at 960 tpq and 40 BPM = 28.25 beats * 1.5 s/beat = 42.375 s
    expect(parsed.duration).toBeCloseTo(42.375, 2);
    const noteOns = parsed.events.filter((e) => e.kind === "noteOn");
    expect(noteOns.length).toBe(139);

    const pcm = renderMidiToPcm(parsed, sf, 44100, 0);
    expect(pcm.left.length).toBe(Math.ceil(parsed.duration * 44100));
    expect(pcm.right.length).toBe(pcm.left.length);

    let peak = 0;
    let sumSq = 0;
    for (let i = 0; i < pcm.left.length; i++) {
      const l = pcm.left[i]!;
      const r = pcm.right[i]!;
      expect(Number.isFinite(l) && Number.isFinite(r)).toBe(true);
      const a = Math.max(Math.abs(l), Math.abs(r));
      if (a > peak) peak = a;
      sumSq += l * l + r * r;
    }
    const rms = Math.sqrt(sumSq / (pcm.left.length * 2));
    expect(peak).toBeGreaterThan(0.2);
    expect(peak).toBeLessThanOrEqual(1.0);
    expect(rms).toBeGreaterThan(0.01);
  });

  it("renders all four Nordic Game Jam MIDI files to non-silent PCM", () => {
    const names = ["sndTitle.mid", "sndEat.mid", "sndGreg.mid", "sndKeita.mid"];
    for (const name of names) {
      const bytes = new Uint8Array(
        readFileSync(join(ROOT, "decompiled/nordic-game-jam-the-game/dump/sounds", name)),
      );
      const parsed = parseMidi(bytes);
      expect(parsed.duration).toBeGreaterThan(5);
      const pcm = renderMidiToPcm(parsed, sf, 22050, 0);
      expect(pcm.left.length).toBe(Math.ceil(parsed.duration * 22050));
      let peak = 0;
      for (let i = 0; i < pcm.left.length; i++) {
        const a = Math.max(Math.abs(pcm.left[i]!), Math.abs(pcm.right[i]!));
        if (a > peak) peak = a;
      }
      expect(peak).toBeGreaterThan(0.05);
    }
  });

  it("places note-on audio accurately in time", () => {
    // 120 BPM (500,000 us/quarter), 480 tpq => 480 ticks = 0.5 s
    const midiBytes = makeSyntheticMidi(480, 500_000, [
      { delta: 0, bytes: [0xc0, 0] },            // Program 0 (Piano)
      { delta: 480, bytes: [0x90, 69, 110] },    // Note On A4 at 0.50 s
      { delta: 480, bytes: [0x80, 69, 0] },      // Note Off at 1.00 s
      { delta: 240, bytes: [0x90, 72, 110] },    // Note On C5 at 1.25 s
      { delta: 480, bytes: [0x80, 72, 0] },      // Note Off at 1.75 s
    ]);
    const parsed = parseMidi(midiBytes);
    expect(parsed.duration).toBeCloseTo(1.75, 4);
    const noteOns = parsed.events.filter((e) => e.kind === "noteOn");
    expect(noteOns.map((e) => e.time)).toEqual([0.5, 1.25]);

    const sr = 22050;
    const pcm = renderMidiToPcm(parsed, sf, sr, 0);
    // Strictly silent before 0.50 s
    let prePeak = 0;
    for (let i = 0; i < Math.floor(0.49 * sr); i++) {
      prePeak = Math.max(prePeak, Math.abs(pcm.left[i]!), Math.abs(pcm.right[i]!));
    }
    expect(prePeak).toBe(0);

    // Non-silent immediately after 0.50 s
    let postPeak = 0;
    for (let i = Math.floor(0.51 * sr); i < Math.floor(0.75 * sr); i++) {
      postPeak = Math.max(postPeak, Math.abs(pcm.left[i]!), Math.abs(pcm.right[i]!));
    }
    expect(postPeak).toBeGreaterThan(0.05);
  });
});

// ---- Mock Web Audio graph for DirectSound effect chain unit tests ----

interface MockNode extends FxAudioNode {
  kind: string;
  connections: (FxAudioNode | FxAudioParam)[];
}

class MockFxContext implements FxAudioContext {
  readonly sampleRate = 44100;
  readonly gains: (FxGainNode & MockNode)[] = [];
  readonly delays: (FxDelayNode & MockNode & { maxDelayTime: number })[] = [];
  readonly oscs: (FxOscillatorNode & MockNode & { started: boolean; stopped: boolean })[] = [];
  readonly convolvers: (FxConvolverNode & MockNode)[] = [];

  createGain(): FxGainNode {
    const node: FxGainNode & MockNode = {
      kind: "gain",
      gain: { value: 1 },
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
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
    const node: FxOscillatorNode & MockNode & { started: boolean; stopped: boolean } = {
      kind: "oscillator",
      type: "sine",
      frequency: { value: 440 },
      started: false,
      stopped: false,
      connections: [],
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
      connections: [],
      connect(dest) {
        this.connections.push(dest);
        return dest as FxAudioNode;
      },
    };
    this.convolvers.push(node);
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

  it("builds Chorus with DirectSound DMO defaults", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_CHORUS)!;
    expect(chain).not.toBeNull();
    expect(ctx.delays.length).toBe(1);
    expect(ctx.delays[0]!.delayTime.value).toBeCloseTo(DSFX_DEFAULTS.chorus.delaySec, 6);
    expect(ctx.oscs.length).toBe(1);
    expect(ctx.oscs[0]!.type).toBe("sine");
    expect(ctx.oscs[0]!.frequency.value).toBeCloseTo(1.1, 4);
    expect(ctx.oscs[0]!.started).toBe(true);
    expect(ctx.gains.some((g) => g.gain.value === 0.25)).toBe(true);
    chain.dispose();
    expect(ctx.oscs[0]!.stopped).toBe(true);
  });

  it("builds Echo with DirectSound DMO defaults (500 ms, 50% feedback, 50% wet/dry)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_ECHO)!;
    expect(chain).not.toBeNull();
    expect(ctx.delays.length).toBe(1);
    expect(ctx.delays[0]!.delayTime.value).toBeCloseTo(0.5, 4);
    expect(ctx.oscs.length).toBe(0);
    // dry=0.5, wet=0.5, feedback=0.5
    expect(ctx.gains.filter((g) => g.gain.value === 0.5).length).toBe(3);
  });

  it("builds Flanger with DirectSound DMO defaults (2 ms, 0.25 Hz sine, -50% feedback)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_FLANGER)!;
    expect(chain).not.toBeNull();
    expect(ctx.delays.length).toBe(1);
    expect(ctx.delays[0]!.delayTime.value).toBeCloseTo(0.002, 6);
    expect(ctx.oscs.length).toBe(1);
    expect(ctx.oscs[0]!.type).toBe("sine");
    expect(ctx.oscs[0]!.frequency.value).toBeCloseTo(0.25, 4);
    expect(ctx.gains.some((g) => g.gain.value === -0.5)).toBe(true);
    chain.dispose();
    expect(ctx.oscs[0]!.stopped).toBe(true);
  });

  it("builds Gargle with DirectSound DMO defaults (20 Hz triangle 100% AM)", () => {
    const ctx = new MockFxContext();
    const chain = buildEffectChain(ctx, SE_GARGLE)!;
    expect(chain).not.toBeNull();
    expect(ctx.oscs.length).toBe(1);
    expect(ctx.oscs[0]!.type).toBe("triangle");
    expect(ctx.oscs[0]!.frequency.value).toBe(20);
    // AM gain base = 0.5, LFO scale = 0.5 => [0, 1] modulation
    expect(ctx.gains.filter((g) => g.gain.value === 0.5).length).toBe(2);
    chain.dispose();
    expect(ctx.oscs[0]!.stopped).toBe(true);
  });

  it("builds WavesReverb with 1000 ms decaying stereo impulse response", () => {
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

    const chain = buildEffectChain(ctx, SE_REVERB, ir)!;
    expect(chain).not.toBeNull();
    expect(ctx.convolvers.length).toBe(1);
    expect(ctx.convolvers[0]!.buffer).toBe(ir);
  });

  it("chains multiple effects in series and disposes all oscillators", () => {
    const ctx = new MockFxContext();
    const allFlags = SE_CHORUS | SE_ECHO | SE_FLANGER | SE_GARGLE | SE_REVERB;
    const chain = buildEffectChain(ctx, allFlags)!;
    expect(chain).not.toBeNull();
    // 3 delays (chorus, echo, flanger), 3 oscillators (chorus, flanger, gargle), 1 convolver (reverb)
    expect(ctx.delays.length).toBe(3);
    expect(ctx.oscs.length).toBe(3);
    expect(ctx.convolvers.length).toBe(1);
    expect(ctx.oscs.every((o) => o.started)).toBe(true);
    chain.dispose();
    expect(ctx.oscs.every((o) => o.stopped)).toBe(true);
  });
});
