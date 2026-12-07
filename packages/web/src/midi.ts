/**
 * Pure TypeScript Standard MIDI File (SMF) parser, SoundFont 2 (.sf2) loader, and
 * polyphonic wavetable synthesizer. Runs headless under Bun as well as in the browser.
 */

export type MidiEventKind =
  | "noteOn"
  | "noteOff"
  | "programChange"
  | "controlChange"
  | "pitchBend";

export interface MidiEvent {
  /** Absolute time in seconds from the start of the sequence. */
  time: number;
  /** Absolute tick from the start of the sequence. */
  tick: number;
  kind: MidiEventKind;
  channel: number;
  /** Note number (noteOn/noteOff), program (programChange), controller (CC), or 14-bit bend (-8192..8191). */
  data1: number;
  /** Velocity (noteOn/noteOff) or controller value (CC). */
  data2: number;
}

export interface ParsedMidi {
  format: number;
  ticksPerQuarter: number;
  /** Exact sequence length in seconds (from tick 0 to the final track event). */
  duration: number;
  events: MidiEvent[];
}

interface RawEvent {
  tick: number;
  order: number;
  type: MidiEventKind | "tempo";
  channel: number;
  data1: number;
  data2: number;
}

/** Parses a Standard MIDI File (Format 0, 1, or 2) into time-stamped channel events. */
export function parseMidi(bytes: Uint8Array): ParsedMidi {
  if (bytes.length < 14) throw new Error("MIDI file too short");
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  if (
    bytes[0] !== 0x4d || bytes[1] !== 0x54 || bytes[2] !== 0x68 || bytes[3] !== 0x64
  ) {
    throw new Error("Invalid MIDI header (expected MThd)");
  }
  const headerLen = dv.getUint32(4);
  const format = dv.getUint16(8);
  const ntrks = dv.getUint16(10);
  const division = dv.getUint16(12);
  const isSmpte = (division & 0x8000) !== 0;
  const ticksPerQuarter = isSmpte ? 480 : Math.max(1, division);
  const smpteTicksPerSec = isSmpte ? -((division << 16) >> 24) * (division & 0xff) : 0;

  let offset = 8 + headerLen;
  const raw: RawEvent[] = [];
  let order = 0;
  let maxTick = 0;

  for (let t = 0; t < ntrks && offset + 8 <= bytes.length; t++) {
    if (
      bytes[offset] !== 0x4d || bytes[offset + 1] !== 0x54 || bytes[offset + 2] !== 0x72 || bytes[offset + 3] !== 0x6b
    ) {
      throw new Error(`Invalid MIDI track header at offset ${offset}`);
    }
    const trackLen = dv.getUint32(offset + 4);
    let p = offset + 8;
    const end = Math.min(bytes.length, p + trackLen);
    let tick = 0;
    let runningStatus = 0;

    while (p < end) {
      // Variable-length delta time
      let delta = 0;
      for (let i = 0; i < 4 && p < end; i++) {
        const b = bytes[p++]!;
        delta = (delta << 7) | (b & 0x7f);
        if ((b & 0x80) === 0) break;
      }
      tick += delta;
      if (tick > maxTick) maxTick = tick;
      if (p >= end) break;

      let status = bytes[p]!;
      if (status & 0x80) {
        p++;
        if (status < 0xf0) runningStatus = status;
      } else {
        status = runningStatus;
      }

      if (status === 0xff) {
        // Meta event
        const metaType = bytes[p++]!;
        let len = 0;
        for (let i = 0; i < 4 && p < end; i++) {
          const b = bytes[p++]!;
          len = (len << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) break;
        }
        if (metaType === 0x51 && len === 3 && p + 3 <= end) {
          const usPerQuarter = (bytes[p]! << 16) | (bytes[p + 1]! << 8) | bytes[p + 2]!;
          raw.push({ tick, order: order++, type: "tempo", channel: 0, data1: usPerQuarter, data2: 0 });
        }
        p += len;
      } else if (status === 0xf0 || status === 0xf7) {
        // SysEx
        let len = 0;
        for (let i = 0; i < 4 && p < end; i++) {
          const b = bytes[p++]!;
          len = (len << 7) | (b & 0x7f);
          if ((b & 0x80) === 0) break;
        }
        p += len;
      } else {
        const hi = status & 0xf0;
        const ch = status & 0x0f;
        if (hi === 0xc0) {
          const prog = bytes[p++] ?? 0;
          raw.push({ tick, order: order++, type: "programChange", channel: ch, data1: prog, data2: 0 });
        } else if (hi === 0xd0) {
          p++; // channel aftertouch
        } else {
          const d1 = bytes[p++] ?? 0;
          const d2 = bytes[p++] ?? 0;
          if (hi === 0x90) {
            raw.push({
              tick,
              order: order++,
              type: d2 > 0 ? "noteOn" : "noteOff",
              channel: ch,
              data1: d1,
              data2: d2,
            });
          } else if (hi === 0x80) {
            raw.push({ tick, order: order++, type: "noteOff", channel: ch, data1: d1, data2: d2 });
          } else if (hi === 0xb0) {
            raw.push({ tick, order: order++, type: "controlChange", channel: ch, data1: d1, data2: d2 });
          } else if (hi === 0xe0) {
            const bend = ((d2 << 7) | d1) - 8192;
            raw.push({ tick, order: order++, type: "pitchBend", channel: ch, data1: bend, data2: 0 });
          }
        }
      }
    }
    offset = end;
  }

  raw.sort((a, b) => a.tick - b.tick || a.order - b.order);

  // Convert ticks to seconds via tempo map (default 120 BPM = 500,000 us/quarter)
  let usPerQuarter = 500_000;
  let lastTick = 0;
  let lastTime = 0;
  const tickToSec = (tick: number): number => {
    const dt = tick - lastTick;
    if (isSmpte) return lastTime + dt / smpteTicksPerSec;
    return lastTime + (dt * usPerQuarter) / (ticksPerQuarter * 1_000_000);
  };

  const events: MidiEvent[] = [];
  for (const ev of raw) {
    const time = tickToSec(ev.tick);
    lastTime = time;
    lastTick = ev.tick;
    if (ev.type === "tempo") {
      if (ev.data1 > 0) usPerQuarter = ev.data1;
    } else {
      events.push({
        time,
        tick: ev.tick,
        kind: ev.type,
        channel: ev.channel,
        data1: ev.data1,
        data2: ev.data2,
      });
    }
  }
  const duration = tickToSec(maxTick);
  return { format, ticksPerQuarter, duration, events };
}

// ---- SoundFont 2 (.sf2) curves & helpers ----

/** Maximum attenuation floor in centibels (SF2.01 §8.1.2 / FluidSynth FLUID_PEAK_ATTENUATION). */
const SF2_MAX_ATTEN_CB = 960;

/**
 * SoundFont 2.01 §9.5.3 concave attenuation curve for unipolar negative modulators
 * (Note-On velocity, CC7 Volume, CC11 Expression), mapping MIDI 0..127 to 960..0 cB.
 */
export function sf2ConcaveAttenCb(val: number): number {
  if (val <= 0) return SF2_MAX_ATTEN_CB;
  if (val >= 127) return 0;
  const cb = -400 * Math.log10(val / 127);
  return Math.min(SF2_MAX_ATTEN_CB, Math.max(0, cb));
}

/** Linear amplitude gain for SF2.01 concave attenuation (0 at val=0, 1 at val=127). */
export function sf2ConcaveGain(val: number): number {
  if (val <= 0) return 0;
  if (val >= 127) return 1;
  return Math.pow(10, -sf2ConcaveAttenCb(val) / 200);
}

/**
 * C1-continuous soft-knee limiter. Transparent for |x| <= 0.85, then smoothly
 * compresses into (-1, 1) with unit slope at the knee (no discontinuity).
 */
export function softLimit(x: number): number {
  const T = 0.85;
  const ax = Math.abs(x);
  if (ax <= T) return x;
  const limited = T + (1 - T) * Math.tanh((ax - T) / (1 - T));
  return x < 0 ? -limited : limited;
}

const timecentsToSec = (tc: number): number => (tc <= -11900 ? 0 : Math.pow(2, tc / 1200));
const centsToHz = (c: number): number => 8.175798915643707 * Math.pow(2, c / 1200);
const centibelsToGain = (cb: number): number => (cb <= 0 ? 1 : cb >= SF2_MAX_ATTEN_CB ? 0 : Math.pow(10, -cb / 200));
const signed16 = (u: number): number => (u >= 0x8000 ? u - 0x10000 : u);

// ---- SoundFont 2 (.sf2) loader ----

export interface Sf2Zone {
  keyLo: number;
  keyHi: number;
  velLo: number;
  velHi: number;
  sampleStart: number;
  sampleEnd: number;
  startLoop: number;
  endLoop: number;
  sampleRate: number;
  rootKey: number;
  coarseTune: number;
  fineTune: number;
  scaleTuning: number;
  sampleModes: number;
  attenuationGain: number;
  pan: number;
  // Volume envelope (decay & release are linear in dB per SF2.01)
  delaySec: number;
  attackSec: number;
  holdSec: number;
  decaySec: number;
  sustainCb: number;
  sustainLevel: number;
  releaseSec: number;
  keynumToVolEnvHold: number;
  keynumToVolEnvDecay: number;
  // Low-pass filter
  initialFilterFc: number;
  initialFilterQ: number;
  // Modulation envelope
  modEnvDelaySec: number;
  modEnvAttackSec: number;
  modEnvHoldSec: number;
  modEnvDecaySec: number;
  modEnvSustain: number;
  modEnvReleaseSec: number;
  modEnvToPitch: number;
  modEnvToFilterFc: number;
  // Vibrato & modulation LFOs
  vibLfoDelaySec: number;
  vibLfoFreqHz: number;
  vibLfoToPitch: number;
  modLfoDelaySec: number;
  modLfoFreqHz: number;
  modLfoToPitch: number;
  modLfoToFilterFc: number;
  modLfoToVolume: number;
  // Effects sends (0..1)
  reverbSend: number;
  chorusSend: number;
  exclusiveClass: number;
}

export interface SoundFont {
  /** Normalized float PCM sample pool [-1, 1]. */
  samples: Float32Array;
  /** Keyed by `(bank << 7) | preset`. */
  presets: Map<number, Sf2Zone[]>;
}

function fourCC(b: Uint8Array, off: number): string {
  return String.fromCharCode(b[off]!, b[off + 1]!, b[off + 2]!, b[off + 3]!);
}

function findRiffChunks(b: Uint8Array, start: number, end: number): Map<string, { off: number; size: number }> {
  const dv = new DataView(b.buffer, b.byteOffset, b.byteLength);
  const map = new Map<string, { off: number; size: number }>();
  let p = start;
  while (p + 8 <= end) {
    const id = fourCC(b, p);
    const size = dv.getUint32(p + 4, true);
    if (id === "LIST") {
      map.set(`LIST:${fourCC(b, p + 8)}`, { off: p + 12, size: size - 4 });
    } else {
      map.set(id, { off: p + 8, size });
    }
    p += 8 + size + (size & 1);
  }
  return map;
}

/** Parses a SoundFont 2 (.sf2) file into a ready-to-play wavetable bank. */
export function parseSoundFont(bytes: Uint8Array): SoundFont {
  if (bytes.length < 12 || fourCC(bytes, 0) !== "RIFF" || fourCC(bytes, 8) !== "sfbk") {
    throw new Error("Invalid SoundFont 2 file");
  }
  const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const top = findRiffChunks(bytes, 12, bytes.length);
  const sdta = top.get("LIST:sdta");
  const pdta = top.get("LIST:pdta");
  if (!sdta || !pdta) throw new Error("SF2 missing sdta or pdta chunk");

  const sdtaChunks = findRiffChunks(bytes, sdta.off, sdta.off + sdta.size);
  const pdtaChunks = findRiffChunks(bytes, pdta.off, pdta.off + pdta.size);
  const smplC = sdtaChunks.get("smpl");
  if (!smplC) throw new Error("SF2 missing smpl chunk");

  const sampleCount = smplC.size >> 1;
  const samples = new Float32Array(sampleCount);
  for (let i = 0; i < sampleCount; i++) {
    samples[i] = dv.getInt16(smplC.off + i * 2, true) / 32768;
  }

  const readBags = (c: { off: number; size: number }): number[] => {
    const out: number[] = [];
    for (let p = c.off; p < c.off + c.size; p += 4) out.push(dv.getUint16(p, true));
    return out;
  };
  const readGens = (c: { off: number; size: number }): { oper: number; amount: number }[] => {
    const out: { oper: number; amount: number }[] = [];
    for (let p = c.off; p < c.off + c.size; p += 4) {
      out.push({ oper: dv.getUint16(p, true), amount: dv.getUint16(p + 2, true) });
    }
    return out;
  };

  const phdrC = pdtaChunks.get("phdr")!;
  const pbagC = pdtaChunks.get("pbag")!;
  const pgenC = pdtaChunks.get("pgen")!;
  const instC = pdtaChunks.get("inst")!;
  const ibagC = pdtaChunks.get("ibag")!;
  const igenC = pdtaChunks.get("igen")!;
  const shdrC = pdtaChunks.get("shdr")!;

  const pbags = readBags(pbagC);
  const pgens = readGens(pgenC);
  const ibags = readBags(ibagC);
  const igens = readGens(igenC);

  const phdrs: { preset: number; bank: number; bagNdx: number }[] = [];
  for (let p = phdrC.off; p < phdrC.off + phdrC.size; p += 38) {
    phdrs.push({
      preset: dv.getUint16(p + 20, true),
      bank: dv.getUint16(p + 22, true),
      bagNdx: dv.getUint16(p + 24, true),
    });
  }
  const insts: { bagNdx: number }[] = [];
  for (let p = instC.off; p < instC.off + instC.size; p += 22) {
    insts.push({ bagNdx: dv.getUint16(p + 20, true) });
  }
  const shdrs: {
    start: number;
    end: number;
    startLoop: number;
    endLoop: number;
    sampleRate: number;
    originalPitch: number;
    pitchCorrection: number;
  }[] = [];
  for (let p = shdrC.off; p < shdrC.off + shdrC.size; p += 46) {
    shdrs.push({
      start: dv.getUint32(p + 20, true),
      end: dv.getUint32(p + 24, true),
      startLoop: dv.getUint32(p + 28, true),
      endLoop: dv.getUint32(p + 32, true),
      sampleRate: dv.getUint32(p + 36, true),
      originalPitch: bytes[p + 40]!,
      pitchCorrection: dv.getInt8(p + 41),
    });
  }

  const presets = new Map<number, Sf2Zone[]>();

  for (let pi = 0; pi < phdrs.length - 1; pi++) {
    const ph = phdrs[pi]!;
    const pStart = ph.bagNdx;
    const pEnd = phdrs[pi + 1]!.bagNdx;
    const pGlobal = new Map<number, number>();
    const zones: Sf2Zone[] = [];

    for (let bi = pStart; bi < pEnd; bi++) {
      const gList = pgens.slice(pbags[bi]!, pbags[bi + 1]!);
      const instGen = gList.find((g) => g.oper === 41);
      if (!instGen) {
        if (bi === pStart) for (const g of gList) pGlobal.set(g.oper, g.amount);
        continue;
      }
      const pMap = new Map<number, number>(pGlobal);
      for (const g of gList) pMap.set(g.oper, g.amount);
      const pKey = pMap.get(43);
      const pKeyLo = pKey !== undefined ? pKey & 0xff : 0;
      const pKeyHi = pKey !== undefined ? (pKey >> 8) & 0xff : 127;
      const pVel = pMap.get(44);
      const pVelLo = pVel !== undefined ? pVel & 0xff : 0;
      const pVelHi = pVel !== undefined ? (pVel >> 8) & 0xff : 127;

      const instIdx = instGen.amount;
      if (instIdx >= insts.length - 1) continue;
      const iStart = insts[instIdx]!.bagNdx;
      const iEnd = insts[instIdx + 1]!.bagNdx;
      const iGlobal = new Map<number, number>();

      for (let ibi = iStart; ibi < iEnd; ibi++) {
        const igList = igens.slice(ibags[ibi]!, ibags[ibi + 1]!);
        const smpGen = igList.find((g) => g.oper === 53);
        if (!smpGen) {
          if (ibi === iStart) for (const g of igList) iGlobal.set(g.oper, g.amount);
          continue;
        }
        const iMap = new Map<number, number>(iGlobal);
        for (const g of igList) iMap.set(g.oper, g.amount);

        const s = shdrs[smpGen.amount];
        if (!s || s.end <= s.start) continue;

        const iKey = iMap.get(43);
        const keyLo = Math.max(pKeyLo, iKey !== undefined ? iKey & 0xff : 0);
        const keyHi = Math.min(pKeyHi, iKey !== undefined ? (iKey >> 8) & 0xff : 127);
        const iVel = iMap.get(44);
        const velLo = Math.max(pVelLo, iVel !== undefined ? iVel & 0xff : 0);
        const velHi = Math.min(pVelHi, iVel !== undefined ? (iVel >> 8) & 0xff : 127);
        if (keyLo > keyHi || velLo > velHi) continue;

        const addSigned = (oper: number, def: number): number => {
          const iv = iMap.has(oper) ? signed16(iMap.get(oper)!) : def;
          const pv = pMap.has(oper) ? signed16(pMap.get(oper)!) : 0;
          return iv + pv;
        };

        const overRoot = iMap.get(58);
        const rootKey = overRoot !== undefined && overRoot <= 127 ? overRoot : s.originalPitch <= 127 ? s.originalPitch : 60;
        const startOff = addSigned(0, 0) + addSigned(4, 0) * 32768;
        const endOff = addSigned(1, 0) + addSigned(12, 0) * 32768;
        const slOff = addSigned(2, 0) + addSigned(45, 0) * 32768;
        const elOff = addSigned(3, 0) + addSigned(50, 0) * 32768;

        const delaySec = timecentsToSec(addSigned(33, -12000));
        const attackSec = Math.max(0.001, timecentsToSec(addSigned(34, -12000)));
        const holdSec = timecentsToSec(addSigned(35, -12000));
        const decaySec = Math.max(0.001, timecentsToSec(addSigned(36, -12000)));
        const sustainCb = Math.max(0, Math.min(SF2_MAX_ATTEN_CB, addSigned(37, 0)));
        const releaseSec = Math.max(0.005, timecentsToSec(addSigned(38, -12000)));
        const attenCb = Math.max(0, addSigned(48, 0));
        const panRaw = Math.max(-500, Math.min(500, addSigned(17, 0)));

        const modEnvSustainDecrease = Math.max(0, Math.min(1000, addSigned(29, 0)));

        zones.push({
          keyLo,
          keyHi,
          velLo,
          velHi,
          sampleStart: Math.max(0, Math.min(sampleCount - 1, s.start + startOff)),
          sampleEnd: Math.max(1, Math.min(sampleCount, s.end + endOff)),
          startLoop: Math.max(0, Math.min(sampleCount - 1, s.startLoop + slOff)),
          endLoop: Math.max(1, Math.min(sampleCount, s.endLoop + elOff)),
          sampleRate: s.sampleRate || 22050,
          rootKey,
          coarseTune: addSigned(51, 0),
          fineTune: addSigned(52, 0) + s.pitchCorrection,
          scaleTuning: iMap.has(56) ? iMap.get(56)! : 100,
          sampleModes: iMap.get(54) ?? 0,
          // EMU8000 / FluidSynth standard: initialAttenuation is 0.4 * cB (0.04 dB/cB)
          attenuationGain: attenCb <= 0 ? 1 : attenCb >= 1440 ? 0 : Math.pow(10, -attenCb / 500),
          pan: panRaw / 500,
          delaySec,
          attackSec,
          holdSec,
          decaySec,
          sustainCb,
          sustainLevel: centibelsToGain(sustainCb),
          releaseSec,
          keynumToVolEnvHold: addSigned(39, 0),
          keynumToVolEnvDecay: addSigned(40, 0),
          initialFilterFc: Math.max(1500, Math.min(13500, addSigned(8, 13500))),
          initialFilterQ: Math.max(0, Math.min(960, addSigned(9, 0))),
          modEnvDelaySec: timecentsToSec(addSigned(25, -12000)),
          modEnvAttackSec: Math.max(0.001, timecentsToSec(addSigned(26, -12000))),
          modEnvHoldSec: timecentsToSec(addSigned(27, -12000)),
          modEnvDecaySec: Math.max(0.001, timecentsToSec(addSigned(28, -12000))),
          modEnvSustain: 1 - modEnvSustainDecrease / 1000,
          modEnvReleaseSec: Math.max(0.005, timecentsToSec(addSigned(30, -12000))),
          modEnvToPitch: addSigned(7, 0),
          modEnvToFilterFc: addSigned(11, 0),
          vibLfoDelaySec: timecentsToSec(addSigned(23, -12000)),
          vibLfoFreqHz: centsToHz(Math.max(-16000, Math.min(4500, addSigned(24, 0)))),
          vibLfoToPitch: addSigned(6, 0),
          modLfoDelaySec: timecentsToSec(addSigned(21, -12000)),
          modLfoFreqHz: centsToHz(Math.max(-16000, Math.min(4500, addSigned(22, 0)))),
          modLfoToPitch: addSigned(5, 0),
          modLfoToFilterFc: addSigned(10, 0),
          modLfoToVolume: addSigned(13, 0),
          reverbSend: Math.max(0, Math.min(1, addSigned(16, 0) / 1000)),
          chorusSend: Math.max(0, Math.min(1, addSigned(15, 0) / 1000)),
          exclusiveClass: iMap.get(57) ?? 0,
        });
      }
    }

    if (zones.length > 0) {
      presets.set((ph.bank << 7) | ph.preset, zones);
    }
  }

  return { samples, presets };
}

// ---- Polyphonic Wavetable Synthesizer ----

interface ChannelState {
  program: number;
  bank: number;
  volume: number;     // CC 7 gain (SF2 concave curve)
  expression: number; // CC 11 gain (SF2 concave curve)
  pan: number;        // CC 10 (-1..1)
  modWheel: number;   // CC 1 (0..127)
  reverbSend: number; // CC 91 (0..127, GS default 40)
  chorusSend: number; // CC 93 (0..127, GS default 0)
  sustain: boolean;   // CC 64
  pitchBend: number;  // semitones (-2..+2)
}

interface SynthVoice {
  channel: number;
  note: number;
  zone: Sf2Zone;
  pos: number;
  velocityGain: number;
  // Volume envelope (attack linear in amplitude; decay/release linear in dB)
  envStage: number; // 0=delay, 1=attack, 2=hold, 3=decay, 4=sustain, 5=release, 6=done
  envTime: number;
  envLevel: number;
  envCb: number;
  holdSec: number;
  decaySec: number;
  // Modulation envelope (linear in 0..1)
  modEnvStage: number;
  modEnvTime: number;
  modEnvLevel: number;
  // LFO state
  voiceTime: number;
  vibPhase: number;
  modPhase: number;
  // 2-pole resonant low-pass filter state
  z1: number;
  z2: number;
  // Smoothed per-voice stereo gains (prevents 1-sample zipper clicks on CC7/CC10/CC11 jumps)
  curGainL: number;
  curGainR: number;
  sustained: boolean;
  released: boolean;
}

export interface RenderedPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  duration: number;
}

export interface RenderedLoopPcm extends RenderedPcm {
  /** Frame index where pass 2 starts (Web Audio `loopStart = loopStartFrame / sampleRate`). */
  loopStartFrame: number;
  /** Frame index where pass 2 ends (Web Audio `loopEnd = loopEndFrame / sampleRate`). */
  loopEndFrame: number;
}

const MAX_VOICES = 64;
const TWO_PI = Math.PI * 2;

/** Stereo chorus send processor (two 90°-phased modulated delay lines). */
function applyStereoChorusSend(
  inL: Float32Array,
  inR: Float32Array,
  outL: Float32Array,
  outR: Float32Array,
  sampleRate: number,
): void {
  const n = inL.length;
  const maxDelay = Math.ceil(sampleRate * 0.035) + 4;
  const bufL = new Float32Array(maxDelay);
  const bufR = new Float32Array(maxDelay);
  const baseDelay = 0.012 * sampleRate;
  const depth = 0.002 * sampleRate;
  const lfoInc = (TWO_PI * 0.8) / sampleRate;
  const wetGain = 0.45;
  let w = 0;
  let phase = 0;

  for (let i = 0; i < n; i++) {
    bufL[w] = inL[i]!;
    bufR[w] = inR[i]!;
    const dL = baseDelay + depth * Math.sin(phase);
    const dR = baseDelay + depth * Math.cos(phase); // 90° stereo phase

    let rL = w - dL;
    if (rL < 0) rL += maxDelay;
    const iL0 = Math.floor(rL);
    const fL = rL - iL0;
    const sL = bufL[iL0]! + (bufL[(iL0 + 1) % maxDelay]! - bufL[iL0]!) * fL;

    let rR = w - dR;
    if (rR < 0) rR += maxDelay;
    const iR0 = Math.floor(rR);
    const fR = rR - iR0;
    const sR = bufR[iR0]! + (bufR[(iR0 + 1) % maxDelay]! - bufR[iR0]!) * fR;

    outL[i]! += sL * wetGain;
    outR[i]! += sR * wetGain;
    w = (w + 1) % maxDelay;
    phase += lfoInc;
  }
}

/** Stereo Schroeder/Freeverb-style reverb send processor (4 damped combs + 2 allpasses per channel). */
function applyStereoReverbSend(
  inL: Float32Array,
  inR: Float32Array,
  outL: Float32Array,
  outR: Float32Array,
  sampleRate: number,
): void {
  const n = inL.length;
  const scale = sampleRate / 44100;
  const combBase = [1116, 1188, 1277, 1356];
  const allpassBase = [556, 441];
  const stereoSpread = 23;
  const feedback = 0.82;
  const damp = 0.25;
  const wetGain = 0.32;

  const makeChannel = (spread: number) => ({
    combs: combBase.map((len) => ({
      buf: new Float32Array(Math.max(16, Math.round((len + spread) * scale))),
      idx: 0,
      store: 0,
    })),
    allpasses: allpassBase.map((len) => ({
      buf: new Float32Array(Math.max(16, Math.round((len + spread) * scale))),
      idx: 0,
    })),
  });

  const chL = makeChannel(0);
  const chR = makeChannel(stereoSpread);

  for (let i = 0; i < n; i++) {
    const monoIn = (inL[i]! + inR[i]!) * 0.5;
    let sumL = 0;
    for (const c of chL.combs) {
      const y = c.buf[c.idx]!;
      c.store = y * (1 - damp) + c.store * damp;
      c.buf[c.idx] = monoIn + c.store * feedback;
      c.idx = (c.idx + 1) % c.buf.length;
      sumL += y;
    }
    for (const a of chL.allpasses) {
      const b = a.buf[a.idx]!;
      const y = -sumL + b;
      a.buf[a.idx] = sumL + b * 0.5;
      a.idx = (a.idx + 1) % a.buf.length;
      sumL = y;
    }

    let sumR = 0;
    for (const c of chR.combs) {
      const y = c.buf[c.idx]!;
      c.store = y * (1 - damp) + c.store * damp;
      c.buf[c.idx] = monoIn + c.store * feedback;
      c.idx = (c.idx + 1) % c.buf.length;
      sumR += y;
    }
    for (const a of chR.allpasses) {
      const b = a.buf[a.idx]!;
      const y = -sumR + b;
      a.buf[a.idx] = sumR + b * 0.5;
      a.idx = (a.idx + 1) % a.buf.length;
      sumR = y;
    }

    outL[i]! += sumL * 0.25 * wetGain;
    outR[i]! += sumR * 0.25 * wetGain;
  }
}

/**
 * Renders a parsed MIDI sequence to stereo float PCM using the given SoundFont.
 *
 * When `passes > 1`, the sequence is re-triggered back-to-back without resetting active voices
 * or reverb/chorus delay lines, matching Windows' MIDI sequencer restarting the file while the
 * synthesizer keeps sounding across the loop boundary.
 */
export function renderMidiToPcm(
  midi: ParsedMidi,
  sf: SoundFont,
  sampleRate = 44100,
  tailSec = 0.25,
  passes = 1,
): RenderedPcm {
  const duration = Math.max(0.01, midi.duration);
  const passCount = Math.max(1, Math.floor(passes));
  const loopFrames = Math.max(1, Math.round(duration * sampleRate));
  const totalFrames =
    passCount === 1
      ? Math.max(1, Math.ceil((duration + tailSec) * sampleRate))
      : Math.max(1, loopFrames * passCount + Math.ceil(tailSec * sampleRate));
  const left = new Float32Array(totalFrames);
  const right = new Float32Array(totalFrames);
  const revBusL = new Float32Array(totalFrames);
  const revBusR = new Float32Array(totalFrames);
  const choBusL = new Float32Array(totalFrames);
  const choBusR = new Float32Array(totalFrames);
  let hasReverbSend = false;
  let hasChorusSend = false;

  const channels: ChannelState[] = Array.from({ length: 16 }, (_, i) => ({
    program: 0,
    bank: i === 9 ? 128 : 0,
    volume: sf2ConcaveGain(100),
    expression: sf2ConcaveGain(127),
    pan: 0,
    modWheel: 0,
    reverbSend: 40, // GS default CC91 = 40
    chorusSend: 0,  // GS default CC93 = 0
    sustain: false,
    pitchBend: 0,
  }));

  const voices: SynthVoice[] = [];
  const samples = sf.samples;

  const findZones = (bank: number, program: number, note: number, vel: number): Sf2Zone[] => {
    const presetZones =
      sf.presets.get((bank << 7) | program) ??
      sf.presets.get(program) ??
      sf.presets.get(0);
    if (!presetZones) return [];
    const matched = presetZones.filter(
      (z) => note >= z.keyLo && note <= z.keyHi && vel >= z.velLo && vel <= z.velHi,
    );
    if (matched.length > 0) return matched;
    // Fallback to nearest key zone if out of range
    let best = presetZones[0];
    let bestDist = Infinity;
    for (const z of presetZones) {
      const dist = note < z.keyLo ? z.keyLo - note : note > z.keyHi ? note - z.keyHi : 0;
      if (dist < bestDist) {
        bestDist = dist;
        best = z;
      }
    }
    return best ? [best] : [];
  };

  const releaseVoice = (v: SynthVoice) => {
    v.released = true;
    if (v.envStage === 0) {
      v.envStage = 6;
    } else if (v.envStage === 1) {
      v.envCb = v.envLevel > 1e-5 ? Math.min(SF2_MAX_ATTEN_CB, -200 * Math.log10(v.envLevel)) : SF2_MAX_ATTEN_CB;
      v.envStage = 5;
      v.envTime = 0;
    } else if (v.envStage < 5) {
      v.envStage = 5;
      v.envTime = 0;
    }
    if (v.modEnvStage < 5) {
      v.modEnvStage = 5;
      v.modEnvTime = 0;
    }
  };

  const triggerNoteOn = (chIdx: number, note: number, vel: number) => {
    const ch = channels[chIdx]!;
    const zones = findZones(ch.bank, ch.program, note, vel);
    const velocityGain = sf2ConcaveGain(vel);

    for (const zone of zones) {
      if (zone.exclusiveClass > 0) {
        for (const v of voices) {
          if (v.channel === chIdx && v.zone.exclusiveClass === zone.exclusiveClass && !v.released) {
            releaseVoice(v);
          }
        }
      }
      if (voices.length >= MAX_VOICES) {
        let stealIdx = voices.findIndex((v) => v.released);
        if (stealIdx < 0) stealIdx = 0;
        voices.splice(stealIdx, 1);
      }
      const keyDelta = 60 - note;
      const holdSec = zone.holdSec > 0 ? zone.holdSec * Math.pow(2, (zone.keynumToVolEnvHold * keyDelta) / 1200) : 0;
      const decaySec = Math.max(0.001, zone.decaySec * Math.pow(2, (zone.keynumToVolEnvDecay * keyDelta) / 1200));

      voices.push({
        channel: chIdx,
        note,
        zone,
        pos: zone.sampleStart,
        velocityGain,
        envStage: zone.delaySec > 0 ? 0 : 1,
        envTime: 0,
        envLevel: 0,
        envCb: 0,
        holdSec,
        decaySec,
        modEnvStage: zone.modEnvDelaySec > 0 ? 0 : 1,
        modEnvTime: 0,
        modEnvLevel: 0,
        voiceTime: 0,
        vibPhase: 0,
        modPhase: 0,
        z1: 0,
        z2: 0,
        curGainL: -1,
        curGainR: -1,
        sustained: false,
        released: false,
      });
    }
  };

  const triggerNoteOff = (chIdx: number, note: number) => {
    const ch = channels[chIdx]!;
    for (const v of voices) {
      if (v.channel === chIdx && v.note === note && !v.released) {
        if (ch.sustain) {
          v.sustained = true;
        } else {
          releaseVoice(v);
        }
      }
    }
  };

  const applyEvent = (ev: MidiEvent) => {
    const ch = channels[ev.channel]!;
    switch (ev.kind) {
      case "noteOn":
        triggerNoteOn(ev.channel, ev.data1, ev.data2);
        break;
      case "noteOff":
        triggerNoteOff(ev.channel, ev.data1);
        break;
      case "programChange":
        ch.program = ev.data1 & 0x7f;
        break;
      case "pitchBend":
        ch.pitchBend = (ev.data1 / 8192) * 2;
        break;
      case "controlChange":
        switch (ev.data1) {
          case 0: // Bank Select MSB
            if (ev.channel !== 9) ch.bank = ev.data2 & 0x7f;
            break;
          // Intentionally ignored to match Microsoft GS Wavetable Synth (`dmsynth.dll` / `gm.dls`):
          // - CC32 (Bank Select LSB, e.g. `nordic_sndEat.mid` CC32=0): `gm.dls` defines all GM/GS
          //   patches at bank LSB 0 and Microsoft GS Wavetable Synth ignores bank LSB variations.
          // - CC98/CC99/CC6 (NRPN + Data Entry, e.g. `nordic_sndGreg.mid` ch9 CC99=28 CC98=69 CC6=24,
          //   Roland GS Drum Panpot with no GS Reset SysEx): Microsoft GS Wavetable Synth (DLS Level 1)
          //   implements only GM RPNs (0,0 / 0,1 / 0,2) and ignores Roland GS NRPNs.
          case 1: // Modulation Wheel
            ch.modWheel = ev.data2 & 0x7f;
            break;
          case 7: // Volume (SF2 concave curve)
            ch.volume = sf2ConcaveGain(ev.data2 & 0x7f);
            break;
          case 10: // Pan
            ch.pan = (ev.data2 - 64) / 64;
            break;
          case 11: // Expression (SF2 concave curve)
            ch.expression = sf2ConcaveGain(ev.data2 & 0x7f);
            break;
          case 64: { // Sustain pedal
            const on = ev.data2 >= 64;
            if (ch.sustain && !on) {
              for (const v of voices) {
                if (v.channel === ev.channel && v.sustained && !v.released) {
                  v.sustained = false;
                  releaseVoice(v);
                }
              }
            }
            ch.sustain = on;
            break;
          }
          case 91: // Effects 1 Depth (Reverb Send)
            ch.reverbSend = ev.data2 & 0x7f;
            break;
          case 93: // Effects 3 Depth (Chorus Send)
            ch.chorusSend = ev.data2 & 0x7f;
            break;
          case 120: // All Sound Off
            for (let i = voices.length - 1; i >= 0; i--) {
              if (voices[i]!.channel === ev.channel) voices.splice(i, 1);
            }
            break;
          case 121: // Reset All Controllers
            ch.expression = 1;
            ch.modWheel = 0;
            ch.sustain = false;
            ch.pitchBend = 0;
            break;
          case 123: // All Notes Off
            for (const v of voices) {
              if (v.channel === ev.channel && !v.released) {
                releaseVoice(v);
              }
            }
            break;
        }
        break;
    }
  };

  const dt = 1 / sampleRate;
  const BLOCK = 64;
  let pass = 0;
  let evIdx = 0;
  const evCount = midi.events.length;
  const masterGain = 0.45;
  const maxFcHz = sampleRate * 0.44;

  for (let frame = 0; frame < totalFrames; ) {
    while (pass < passCount) {
      if (evIdx >= evCount) {
        pass++;
        evIdx = 0;
        continue;
      }
      const evFrame = pass * loopFrames + Math.floor(midi.events[evIdx]!.time * sampleRate);
      if (evFrame > frame) break;
      applyEvent(midi.events[evIdx++]!);
    }
    const nextEvFrame =
      pass < passCount && evIdx < evCount
        ? Math.min(totalFrames, pass * loopFrames + Math.floor(midi.events[evIdx]!.time * sampleRate))
        : totalFrames;
    const blockEnd = Math.min(totalFrames, nextEvFrame > frame ? Math.min(frame + BLOCK, nextEvFrame) : frame + BLOCK);
    const n = blockEnd - frame;
    const blockDt = n * dt;

    for (let vi = voices.length - 1; vi >= 0; vi--) {
      const v = voices[vi]!;
      const z = v.zone;
      const ch = channels[v.channel]!;

      // Advance Modulation Envelope once per block
      if (v.modEnvStage === 0) {
        v.modEnvTime += blockDt;
        v.modEnvLevel = 0;
        if (v.modEnvTime >= z.modEnvDelaySec) { v.modEnvStage = 1; v.modEnvTime = 0; }
      } else if (v.modEnvStage === 1) {
        v.modEnvTime += blockDt;
        v.modEnvLevel = Math.min(1, v.modEnvTime / z.modEnvAttackSec);
        if (v.modEnvTime >= z.modEnvAttackSec) { v.modEnvStage = z.modEnvHoldSec > 0 ? 2 : 3; v.modEnvTime = 0; }
      } else if (v.modEnvStage === 2) {
        v.modEnvTime += blockDt;
        v.modEnvLevel = 1;
        if (v.modEnvTime >= z.modEnvHoldSec) { v.modEnvStage = 3; v.modEnvTime = 0; }
      } else if (v.modEnvStage === 3) {
        v.modEnvLevel = Math.max(z.modEnvSustain, v.modEnvLevel - blockDt / z.modEnvDecaySec);
        if (v.modEnvLevel <= z.modEnvSustain) { v.modEnvStage = 4; }
      } else if (v.modEnvStage === 5) {
        v.modEnvLevel = Math.max(0, v.modEnvLevel - blockDt / z.modEnvReleaseSec);
        if (v.modEnvLevel <= 0) { v.modEnvStage = 6; }
      }

      // Advance Vibrato & Modulation LFOs once per block
      v.voiceTime += blockDt;
      let vibVal = 0;
      if (v.voiceTime >= z.vibLfoDelaySec) {
        vibVal = Math.sin(v.vibPhase);
        v.vibPhase = (v.vibPhase + TWO_PI * z.vibLfoFreqHz * blockDt) % TWO_PI;
      }
      let modLfoVal = 0;
      if (v.voiceTime >= z.modLfoDelaySec) {
        modLfoVal = Math.sin(v.modPhase);
        v.modPhase = (v.modPhase + TWO_PI * z.modLfoFreqHz * blockDt) % TWO_PI;
      }

      // Pitch modulation (SF2 default modulator: CC1 adds up to 50 cents to vibLfoToPitch)
      const vibPitchCents = vibVal * (z.vibLfoToPitch + (ch.modWheel / 127) * 50);
      const modPitchCents = modLfoVal * z.modLfoToPitch + v.modEnvLevel * z.modEnvToPitch;
      const semitones =
        (v.note - z.rootKey) * (z.scaleTuning / 100) +
        z.coarseTune +
        (z.fineTune + vibPitchCents + modPitchCents) / 100 +
        (v.channel === 9 ? 0 : ch.pitchBend);
      const step = (z.sampleRate / sampleRate) * Math.pow(2, semitones / 12);

      // Volume modulation (SF2.01 §8.1.2 gen 13, modLfoToVolume: positive value means a positive
      // LFO excursion increases volume in centibels; negative value decreases volume).
      const modVolGain = z.modLfoToVolume !== 0 ? Math.pow(10, (modLfoVal * z.modLfoToVolume) / 200) : 1;
      const chGain = ch.volume * ch.expression * v.velocityGain * z.attenuationGain * modVolGain * masterGain;
      const pan = Math.max(-1, Math.min(1, ch.pan + z.pan));
      const panAngle = (pan + 1) * (Math.PI * 0.25);
      const targetGainL = chGain * Math.cos(panAngle);
      const targetGainR = chGain * Math.sin(panAngle);
      let gainL: number;
      let gainR: number;
      let gainStepL = 0;
      let gainStepR = 0;
      if (v.curGainL < 0) {
        gainL = targetGainL;
        gainR = targetGainR;
        v.curGainL = targetGainL;
        v.curGainR = targetGainR;
      } else {
        const smooth = 1 - Math.exp(-blockDt / 0.005);
        const endGainL = v.curGainL + (targetGainL - v.curGainL) * smooth;
        const endGainR = v.curGainR + (targetGainR - v.curGainR) * smooth;
        gainL = v.curGainL;
        gainR = v.curGainR;
        gainStepL = (endGainL - gainL) / n;
        gainStepR = (endGainR - gainR) / n;
        v.curGainL = endGainL;
        v.curGainR = endGainR;
      }

      const revSend = Math.min(1, ch.reverbSend / 127 + z.reverbSend);
      const choSend = Math.min(1, ch.chorusSend / 127 + z.chorusSend);
      if (revSend > 0.001) hasReverbSend = true;
      if (choSend > 0.001) hasChorusSend = true;

      // Low-pass filter (2-pole biquad, bypassed when fully open and unresonant)
      const fcCents = Math.max(1500, Math.min(13500, z.initialFilterFc + v.modEnvLevel * z.modEnvToFilterFc + modLfoVal * z.modLfoToFilterFc));
      const fcHz = Math.min(maxFcHz, centsToHz(fcCents));
      const filterActive = fcHz < maxFcHz - 10 || z.initialFilterQ > 5;
      let b0 = 1, b1 = 0, b2 = 0, a1 = 0, a2 = 0;
      if (filterActive) {
        const w0 = (TWO_PI * fcHz) / sampleRate;
        const cosW0 = Math.cos(w0);
        const sinW0 = Math.sin(w0);
        // SF2 initialFilterQ is resonance in cB above 0.707 (-3 dB Butterworth)
        const qLin = Math.pow(10, Math.min(240, z.initialFilterQ) / 200) * Math.SQRT1_2;
        const alpha = sinW0 / (2 * Math.max(0.5, qLin));
        const a0Inv = 1 / (1 + alpha);
        b0 = ((1 - cosW0) * 0.5) * a0Inv;
        b1 = (1 - cosW0) * a0Inv;
        b2 = b0;
        a1 = (-2 * cosW0) * a0Inv;
        a2 = (1 - alpha) * a0Inv;
      }

      const loopActive =
        (z.sampleModes === 1 || (z.sampleModes === 3 && !v.released)) && z.endLoop > z.startLoop + 1;
      const loopLen = z.endLoop - z.startLoop;
      const decayCbPerSample = (SF2_MAX_ATTEN_CB / v.decaySec) * dt;
      const releaseCbPerSample = (SF2_MAX_ATTEN_CB / z.releaseSec) * dt;

      let pos = v.pos;
      let stage = v.envStage;
      let envTime = v.envTime;
      let envLevel = v.envLevel;
      let envCb = v.envCb;
      let z1 = v.z1;
      let z2 = v.z2;

      for (let i = 0; i < n; i++) {
        // Advance SF2 AHDSR volume envelope:
        // Attack is linear in amplitude; decay & release are linear in dB (centibels).
        if (stage === 0) {
          envTime += dt;
          envLevel = 0;
          if (envTime >= z.delaySec) { stage = 1; envTime = 0; }
        } else if (stage === 1) {
          envTime += dt;
          envLevel = Math.min(1, envTime / z.attackSec);
          if (envTime >= z.attackSec) {
            envLevel = 1;
            envCb = 0;
            stage = v.holdSec > 0 ? 2 : 3;
            envTime = 0;
          }
        } else if (stage === 2) {
          envTime += dt;
          envLevel = 1;
          if (envTime >= v.holdSec) { stage = 3; envTime = 0; envCb = 0; }
        } else if (stage === 3) {
          envCb += decayCbPerSample;
          if (envCb >= z.sustainCb) {
            envCb = z.sustainCb;
            stage = 4;
          }
          envLevel = envCb >= SF2_MAX_ATTEN_CB ? 0 : Math.pow(10, -envCb / 200);
        } else if (stage === 4) {
          envLevel = z.sustainLevel;
          if (z.sustainCb >= SF2_MAX_ATTEN_CB) { stage = 6; break; }
        } else if (stage === 5) {
          envCb += releaseCbPerSample;
          if (envCb >= SF2_MAX_ATTEN_CB) {
            envLevel = 0;
            stage = 6;
            break;
          }
          envLevel = Math.pow(10, -envCb / 200);
        } else {
          break;
        }

        if (loopActive && pos >= z.endLoop) {
          pos = z.startLoop + ((pos - z.startLoop) % loopLen);
        }
        const i0 = Math.floor(pos);
        if (!loopActive && i0 >= z.sampleEnd - 1) {
          stage = 6;
          break;
        }
        const i1 = loopActive && i0 + 1 >= z.endLoop ? z.startLoop : i0 + 1;
        const frac = pos - i0;
        const s0 = samples[i0]!;
        const s1 = samples[i1]!;
        let raw = s0 + (s1 - s0) * frac;
        if (filterActive) {
          const y = b0 * raw + z1;
          z1 = b1 * raw - a1 * y + z2;
          z2 = b2 * raw - a2 * y;
          raw = y;
        }
        const sample = raw * envLevel;
        const outL = sample * gainL;
        const outR = sample * gainR;
        gainL += gainStepL;
        gainR += gainStepR;
        const idx = frame + i;
        left[idx]! += outL;
        right[idx]! += outR;
        if (revSend > 0.001) {
          revBusL[idx]! += outL * revSend;
          revBusR[idx]! += outR * revSend;
        }
        if (choSend > 0.001) {
          choBusL[idx]! += outL * choSend;
          choBusR[idx]! += outR * choSend;
        }
        pos += step;
      }

      v.pos = pos;
      v.envStage = stage;
      v.envTime = envTime;
      v.envLevel = envLevel;
      v.envCb = envCb;
      v.z1 = z1;
      v.z2 = z2;
      if (stage === 6) voices.splice(vi, 1);
    }

    frame = blockEnd;
  }

  if (hasChorusSend) {
    applyStereoChorusSend(choBusL, choBusR, left, right, sampleRate);
  }
  if (hasReverbSend) {
    applyStereoReverbSend(revBusL, revBusR, left, right, sampleRate);
  }

  // Continuous soft-knee limiter to prevent hard clipping on loud chords
  for (let i = 0; i < totalFrames; i++) {
    left[i] = softLimit(left[i]!);
    right[i] = softLimit(right[i]!);
  }

  return { left, right, sampleRate, duration };
}

/**
 * Renders a looping MIDI across two continuous passes (`[0, loopFrames)` clean first pass with
 * no carried tail, `[loopFrames, 2 * loopFrames)` steady-state looped pass with releases and
 * reverb/chorus sends ringing across the wrap). Play from 0 with `loopStart = loopStartFrame / sr`
 * and `loopEnd = loopEndFrame / sr`.
 */
export function renderMidiLoopToPcm(
  midi: ParsedMidi,
  sf: SoundFont,
  sampleRate = 44100,
): RenderedLoopPcm {
  const duration = Math.max(0.01, midi.duration);
  const loopFrames = Math.max(1, Math.round(duration * sampleRate));
  const pcm = renderMidiToPcm(midi, sf, sampleRate, 0, 2);
  return {
    ...pcm,
    loopStartFrame: loopFrames,
    loopEndFrame: loopFrames * 2,
  };
}
