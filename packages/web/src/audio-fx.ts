/**
 * Web Audio implementations of Game Maker 6/7's five DirectSound DMO effects,
 * using Microsoft DirectX 8/9 DirectSound DMO default parameters (GM never alters them).
 *
 * Bitmask constants (from GM 6/7 & OpenGMK `gml/mappings.rs`):
 * - 1  (`se_chorus`):  DSFXChorus      — WetDryMix 50%, Depth 10%, Feedback 25%, Freq 1.1 Hz, Sin, Delay 16 ms, Phase 90°
 * - 2  (`se_echo`):    DSFXEcho        — WetDryMix 50%, Feedback 50%, LeftDelay 500 ms, RightDelay 500 ms, PanDelay false
 * - 4  (`se_flanger`): DSFXFlanger     — WetDryMix 50%, Depth 100%, Feedback -50%, Freq 0.25 Hz, Sin, Delay 2 ms, Phase 0°
 * - 8  (`se_gargle`):  DSFXGargle      — RateHz 20 Hz, WaveShape Triangle (100% AM between 0.0 and 1.0)
 * - 16 (`se_reverb`):  DSFXWavesReverb — InGain 0 dB, ReverbMix 0 dB, ReverbTime 1000 ms, HighFreqRTRatio 0.001
 */

export const SE_CHORUS = 1;
export const SE_ECHO = 2;
export const SE_FLANGER = 4;
export const SE_GARGLE = 8;
export const SE_REVERB = 16;

/** Exact DirectSound DMO default parameters (Microsoft DirectX 8/9 SDK `dsound.h` / MSDN). */
export const DSFX_DEFAULTS = {
  chorus: {
    wetDryMix: 0.5,       // 50%
    depthSec: 0.0016,     // 10% of 16 ms base delay
    feedback: 0.25,       // 25%
    frequencyHz: 1.1,     // 1.1 Hz
    waveform: "sine" as OscillatorType, // DSFXCHORUS_WAVE_SIN (1)
    delaySec: 0.016,      // 16.0 ms
  },
  echo: {
    wetDryMix: 0.5,       // 50%
    feedback: 0.5,        // 50%
    leftDelaySec: 0.5,    // 500 ms
    rightDelaySec: 0.5,   // 500 ms
    panDelay: false,      // FALSE
  },
  flanger: {
    wetDryMix: 0.5,       // 50%
    depthSec: 0.0018,     // ~100% of 2 ms base delay (kept > 0.2 ms)
    feedback: -0.5,       // -50%
    frequencyHz: 0.25,    // 0.25 Hz
    waveform: "sine" as OscillatorType, // DSFXFLANGER_WAVE_SIN (1)
    delaySec: 0.002,      // 2.0 ms
  },
  gargle: {
    rateHz: 20,           // 20 Hz
    waveform: "triangle" as OscillatorType, // DSFXGARGLE_WAVE_TRIANGLE (0)
  },
  reverb: {
    inGainDb: 0.0,        // 0.0 dB
    reverbMixDb: 0.0,     // 0.0 dB
    reverbTimeSec: 1.0,   // 1000 ms (RT60)
    highFreqRTRatio: 0.001,
  },
} as const;

/** Minimal Web Audio context subset needed to build effect chains (allows headless unit testing). */
export interface FxAudioParam {
  value: number;
}
export interface FxAudioNode {
  connect(dest: FxAudioNode | FxAudioParam): FxAudioNode | void;
}
export interface FxGainNode extends FxAudioNode {
  readonly gain: FxAudioParam;
}
export interface FxDelayNode extends FxAudioNode {
  readonly delayTime: FxAudioParam;
}
export interface FxOscillatorNode extends FxAudioNode {
  type: OscillatorType;
  readonly frequency: FxAudioParam;
  start(when?: number): void;
  stop(when?: number): void;
}
export interface FxConvolverNode extends FxAudioNode {
  buffer: AudioBuffer | null;
}
export interface FxAudioContext {
  readonly sampleRate: number;
  createGain(): FxGainNode;
  createDelay(maxDelayTime?: number): FxDelayNode;
  createOscillator(): FxOscillatorNode;
  createConvolver(): FxConvolverNode;
  createBuffer(numberOfChannels: number, length: number, sampleRate: number): AudioBuffer;
}

export interface EffectChain {
  input: FxAudioNode;
  output: FxAudioNode;
  dispose(): void;
}

/**
 * Generates a deterministic stereo impulse response for DSFXWavesReverb
 * (RT60 = 1000 ms, strong high-frequency damping per `fHighFreqRTRatio = 0.001`).
 */
export function createReverbImpulse(ctx: FxAudioContext): AudioBuffer {
  const sr = ctx.sampleRate || 44100;
  const duration = DSFX_DEFAULTS.reverb.reverbTimeSec;
  const length = Math.max(1, Math.round(sr * duration));
  const buffer = ctx.createBuffer(2, length, sr);
  // RT60 decay constant: e^(-6.9078 * t / T60) = 0.001 at t = T60
  const decayRate = 6.907755278982137 / duration;
  // Low-pass filter coefficient reflecting strong high-frequency damping (fHighFreqRTRatio = 0.001)
  const lpAlpha = 0.18;

  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let seed = ch === 0 ? 0x12345678 : 0x9abcdef1;
    let prev = 0;
    for (let i = 0; i < length; i++) {
      // Deterministic xorshift32 noise in [-1, 1]
      seed ^= seed << 13;
      seed ^= seed >>> 17;
      seed ^= seed << 5;
      const white = ((seed >>> 0) / 0x80000000) - 1;
      // 1-pole low-pass for damped reverb tail
      prev += lpAlpha * (white - prev);
      const t = i / sr;
      // Exponential envelope scaled to prevent clipping on wet+dry sum
      data[i] = prev * Math.exp(-decayRate * t) * 0.45;
    }
  }
  return buffer;
}

function buildChorus(ctx: FxAudioContext, oscs: FxOscillatorNode[]): { input: FxAudioNode; output: FxAudioNode } {
  const p = DSFX_DEFAULTS.chorus;
  const input = ctx.createGain();
  const output = ctx.createGain();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  dry.gain.value = 1 - p.wetDryMix;
  wet.gain.value = p.wetDryMix;

  const delay = ctx.createDelay(0.05);
  delay.delayTime.value = p.delaySec;
  const feedback = ctx.createGain();
  feedback.gain.value = p.feedback;

  const lfo = ctx.createOscillator();
  lfo.type = p.waveform;
  lfo.frequency.value = p.frequencyHz;
  const depth = ctx.createGain();
  depth.gain.value = p.depthSec;
  lfo.connect(depth);
  depth.connect(delay.delayTime);
  lfo.start();
  oscs.push(lfo);

  input.connect(dry);
  dry.connect(output);
  input.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(output);
  return { input, output };
}

function buildEcho(ctx: FxAudioContext): { input: FxAudioNode; output: FxAudioNode } {
  const p = DSFX_DEFAULTS.echo;
  const input = ctx.createGain();
  const output = ctx.createGain();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  dry.gain.value = 1 - p.wetDryMix;
  wet.gain.value = p.wetDryMix;

  const delay = ctx.createDelay(2.0);
  delay.delayTime.value = p.leftDelaySec;
  const feedback = ctx.createGain();
  feedback.gain.value = p.feedback;

  input.connect(dry);
  dry.connect(output);
  input.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(output);
  return { input, output };
}

function buildFlanger(ctx: FxAudioContext, oscs: FxOscillatorNode[]): { input: FxAudioNode; output: FxAudioNode } {
  const p = DSFX_DEFAULTS.flanger;
  const input = ctx.createGain();
  const output = ctx.createGain();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  dry.gain.value = 1 - p.wetDryMix;
  wet.gain.value = p.wetDryMix;

  const delay = ctx.createDelay(0.02);
  delay.delayTime.value = p.delaySec;
  const feedback = ctx.createGain();
  feedback.gain.value = p.feedback;

  const lfo = ctx.createOscillator();
  lfo.type = p.waveform;
  lfo.frequency.value = p.frequencyHz;
  const depth = ctx.createGain();
  depth.gain.value = p.depthSec;
  lfo.connect(depth);
  depth.connect(delay.delayTime);
  lfo.start();
  oscs.push(lfo);

  input.connect(dry);
  dry.connect(output);
  input.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wet);
  wet.connect(output);
  return { input, output };
}

function buildGargle(ctx: FxAudioContext, oscs: FxOscillatorNode[]): { input: FxAudioNode; output: FxAudioNode } {
  const p = DSFX_DEFAULTS.gargle;
  // DirectSound Gargle multiplies input by a 20 Hz triangle wave in [0.0, 1.0].
  const amGain = ctx.createGain();
  amGain.gain.value = 0.5;

  const lfo = ctx.createOscillator();
  lfo.type = p.waveform;
  lfo.frequency.value = p.rateHz;
  const lfoScale = ctx.createGain();
  lfoScale.gain.value = 0.5;
  lfo.connect(lfoScale);
  lfoScale.connect(amGain.gain);
  lfo.start();
  oscs.push(lfo);

  return { input: amGain, output: amGain };
}

function buildReverb(
  ctx: FxAudioContext,
  sharedImpulse: AudioBuffer,
): { input: FxAudioNode; output: FxAudioNode } {
  const input = ctx.createGain();
  const output = ctx.createGain();
  const dry = ctx.createGain();
  const wet = ctx.createGain();
  // fReverbMix = 0 dB: equal dry + wet, normalized to avoid clipping
  dry.gain.value = 0.7;
  wet.gain.value = 0.7;

  const convolver = ctx.createConvolver();
  convolver.buffer = sharedImpulse;

  input.connect(dry);
  dry.connect(output);
  input.connect(convolver);
  convolver.connect(wet);
  wet.connect(output);
  return { input, output };
}

/**
 * Builds a serial Web Audio node chain for all DirectSound effect flags set in `effects`.
 * Returns `null` when `effects === 0` (no effects).
 */
export function buildEffectChain(
  ctx: FxAudioContext,
  effects: number,
  reverbImpulse?: AudioBuffer,
): EffectChain | null {
  const mask = effects & 31;
  if (mask === 0) return null;

  const oscs: FxOscillatorNode[] = [];
  const stages: { input: FxAudioNode; output: FxAudioNode }[] = [];

  if (mask & SE_CHORUS) stages.push(buildChorus(ctx, oscs));
  if (mask & SE_ECHO) stages.push(buildEcho(ctx));
  if (mask & SE_FLANGER) stages.push(buildFlanger(ctx, oscs));
  if (mask & SE_GARGLE) stages.push(buildGargle(ctx, oscs));
  if (mask & SE_REVERB) {
    const ir = reverbImpulse ?? createReverbImpulse(ctx);
    stages.push(buildReverb(ctx, ir));
  }

  for (let i = 0; i < stages.length - 1; i++) {
    stages[i]!.output.connect(stages[i + 1]!.input);
  }

  return {
    input: stages[0]!.input,
    output: stages[stages.length - 1]!.output,
    dispose() {
      for (const osc of oscs) {
        try {
          osc.stop();
        } catch {
          // Already stopped
        }
      }
      oscs.length = 0;
    },
  };
}
