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
  delaySec: number;
  attackSec: number;
  holdSec: number;
  decaySec: number;
  sustainLevel: number;
  releaseSec: number;
  exclusiveClass: number;
}

export interface SoundFont {
  /** Normalized float PCM sample pool [-1, 1]. */
  samples: Float32Array;
  /** Keyed by `(bank << 7) | preset`. */
  presets: Map<number, Sf2Zone[]>;
}

const timecentsToSec = (tc: number): number => (tc <= -11900 ? 0 : Math.pow(2, tc / 1200));
const centibelsToGain = (cb: number): number => (cb <= 0 ? 1 : cb >= 1440 ? 0 : Math.pow(10, -cb / 200));
const signed16 = (u: number): number => (u >= 0x8000 ? u - 0x10000 : u);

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
        const sustainCb = Math.max(0, Math.min(1440, addSigned(37, 0)));
        const releaseSec = Math.max(0.005, timecentsToSec(addSigned(38, -12000)));
        const attenCb = Math.max(0, addSigned(48, 0));
        const panRaw = Math.max(-500, Math.min(500, addSigned(17, 0)));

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
          sustainLevel: centibelsToGain(sustainCb),
          releaseSec,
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
  volume: number;     // CC 7 (0..1)
  expression: number; // CC 11 (0..1)
  pan: number;        // CC 10 (-1..1)
  sustain: boolean;   // CC 64
  pitchBend: number;  // semitones (-2..+2)
}

interface SynthVoice {
  channel: number;
  note: number;
  zone: Sf2Zone;
  pos: number;
  velocityGain: number;
  envStage: number; // 0=delay, 1=attack, 2=hold, 3=decay, 4=sustain, 5=release, 6=done
  envTime: number;
  envLevel: number;
  releaseStartLevel: number;
  sustained: boolean;
  released: boolean;
}

export interface RenderedPcm {
  left: Float32Array;
  right: Float32Array;
  sampleRate: number;
  duration: number;
}

const MAX_VOICES = 64;

/**
 * Renders a parsed MIDI sequence to stereo float PCM using the given SoundFont.
 * `maxDurationSec` optionally caps output length; by default renders the full MIDI duration.
 */
export function renderMidiToPcm(
  midi: ParsedMidi,
  sf: SoundFont,
  sampleRate = 44100,
  tailSec = 0.25,
): RenderedPcm {
  const duration = Math.max(0.01, midi.duration);
  const totalFrames = Math.max(1, Math.ceil((duration + tailSec) * sampleRate));
  const left = new Float32Array(totalFrames);
  const right = new Float32Array(totalFrames);

  const channels: ChannelState[] = Array.from({ length: 16 }, (_, i) => ({
    program: 0,
    bank: i === 9 ? 128 : 0,
    volume: 100 / 127,
    expression: 1,
    pan: 0,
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
    return presetZones.length > 0 ? [presetZones[0]!] : [];
  };

  const triggerNoteOn = (chIdx: number, note: number, vel: number) => {
    const ch = channels[chIdx]!;
    const zones = findZones(ch.bank, ch.program, note, vel);
    // SF2 convex velocity curve: (vel / 127)^2
    const velNorm = vel / 127;
    const velocityGain = velNorm * velNorm;

    for (const zone of zones) {
      if (zone.exclusiveClass > 0) {
        for (const v of voices) {
          if (v.channel === chIdx && v.zone.exclusiveClass === zone.exclusiveClass && !v.released) {
            v.released = true;
            v.envStage = 5;
            v.envTime = 0;
            v.releaseStartLevel = v.envLevel;
          }
        }
      }
      if (voices.length >= MAX_VOICES) {
        // Steal oldest released voice, or oldest voice
        let stealIdx = voices.findIndex((v) => v.released);
        if (stealIdx < 0) stealIdx = 0;
        voices.splice(stealIdx, 1);
      }
      voices.push({
        channel: chIdx,
        note,
        zone,
        pos: zone.sampleStart,
        velocityGain,
        envStage: zone.delaySec > 0 ? 0 : 1,
        envTime: 0,
        envLevel: 0,
        releaseStartLevel: 0,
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
          v.released = true;
          v.envStage = 5;
          v.envTime = 0;
          v.releaseStartLevel = v.envLevel;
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
          case 7: // Volume
            ch.volume = ev.data2 / 127;
            break;
          case 10: // Pan
            ch.pan = (ev.data2 - 64) / 64;
            break;
          case 11: // Expression
            ch.expression = ev.data2 / 127;
            break;
          case 64: { // Sustain pedal
            const on = ev.data2 >= 64;
            if (ch.sustain && !on) {
              for (const v of voices) {
                if (v.channel === ev.channel && v.sustained && !v.released) {
                  v.released = true;
                  v.sustained = false;
                  v.envStage = 5;
                  v.envTime = 0;
                  v.releaseStartLevel = v.envLevel;
                }
              }
            }
            ch.sustain = on;
            break;
          }
          case 120: // All Sound Off
            for (let i = voices.length - 1; i >= 0; i--) {
              if (voices[i]!.channel === ev.channel) voices.splice(i, 1);
            }
            break;
          case 121: // Reset All Controllers
            ch.volume = 100 / 127;
            ch.expression = 1;
            ch.pan = 0;
            ch.sustain = false;
            ch.pitchBend = 0;
            break;
          case 123: // All Notes Off
            for (const v of voices) {
              if (v.channel === ev.channel && !v.released) {
                v.released = true;
                v.envStage = 5;
                v.envTime = 0;
                v.releaseStartLevel = v.envLevel;
              }
            }
            break;
        }
        break;
    }
  };

  const dt = 1 / sampleRate;
  const BLOCK = 64;
  let evIdx = 0;
  const evCount = midi.events.length;
  const masterGain = 0.55;

  for (let frame = 0; frame < totalFrames; ) {
    const nextEvFrame =
      evIdx < evCount ? Math.min(totalFrames, Math.floor(midi.events[evIdx]!.time * sampleRate)) : totalFrames;
    while (evIdx < evCount && Math.floor(midi.events[evIdx]!.time * sampleRate) <= frame) {
      applyEvent(midi.events[evIdx++]!);
    }
    const blockEnd = Math.min(totalFrames, nextEvFrame > frame ? Math.min(frame + BLOCK, nextEvFrame) : frame + BLOCK);
    const n = blockEnd - frame;

    for (let vi = voices.length - 1; vi >= 0; vi--) {
      const v = voices[vi]!;
      const z = v.zone;
      const ch = channels[v.channel]!;
      const semitones =
        (v.note - z.rootKey) * (z.scaleTuning / 100) +
        z.coarseTune +
        z.fineTune / 100 +
        (v.channel === 9 ? 0 : ch.pitchBend);
      const step = (z.sampleRate / sampleRate) * Math.pow(2, semitones / 12);
      const chGain = ch.volume * ch.expression * v.velocityGain * z.attenuationGain * masterGain;
      const pan = Math.max(-1, Math.min(1, ch.pan + z.pan));
      const panAngle = (pan + 1) * (Math.PI * 0.25);
      const gainL = chGain * Math.cos(panAngle);
      const gainR = chGain * Math.sin(panAngle);
      const loopActive =
        (z.sampleModes === 1 || (z.sampleModes === 3 && !v.released)) && z.endLoop > z.startLoop + 1;
      const loopLen = z.endLoop - z.startLoop;

      let pos = v.pos;
      let stage = v.envStage;
      let envTime = v.envTime;
      let envLevel = v.envLevel;

      for (let i = 0; i < n; i++) {
        // Advance AHDSR envelope
        if (stage === 0) {
          envTime += dt;
          envLevel = 0;
          if (envTime >= z.delaySec) { stage = 1; envTime = 0; }
        } else if (stage === 1) {
          envTime += dt;
          envLevel = Math.min(1, envTime / z.attackSec);
          if (envTime >= z.attackSec) { stage = z.holdSec > 0 ? 2 : 3; envTime = 0; }
        } else if (stage === 2) {
          envTime += dt;
          envLevel = 1;
          if (envTime >= z.holdSec) { stage = 3; envTime = 0; }
        } else if (stage === 3) {
          envTime += dt;
          const frac = Math.min(1, envTime / z.decaySec);
          envLevel = 1 - (1 - z.sustainLevel) * frac;
          if (frac >= 1) { stage = 4; envTime = 0; }
        } else if (stage === 4) {
          envLevel = z.sustainLevel;
          if (envLevel <= 0.0005) { stage = 6; break; }
        } else if (stage === 5) {
          envTime += dt;
          const frac = Math.min(1, envTime / z.releaseSec);
          envLevel = v.releaseStartLevel * (1 - frac);
          if (frac >= 1 || envLevel <= 0.0005) { stage = 6; break; }
        } else {
          break;
        }

        if (loopActive && pos >= z.endLoop) {
          pos = z.startLoop + ((pos - z.startLoop) % loopLen);
        }
        const i0 = Math.floor(pos);
        if (i0 >= z.sampleEnd - 1) {
          stage = 6;
          break;
        }
        const frac = pos - i0;
        const s0 = samples[i0]!;
        const s1 = samples[i0 + 1]!;
        const sample = (s0 + (s1 - s0) * frac) * envLevel;
        left[frame + i]! += sample * gainL;
        right[frame + i]! += sample * gainR;
        pos += step;
      }

      v.pos = pos;
      v.envStage = stage;
      v.envTime = envTime;
      v.envLevel = envLevel;
      if (stage === 6) voices.splice(vi, 1);
    }

    frame = blockEnd;
  }

  // Soft limiter to prevent hard clipping on loud chords
  for (let i = 0; i < totalFrames; i++) {
    const l = left[i]!;
    const r = right[i]!;
    if (l > 0.95 || l < -0.95) left[i] = Math.tanh(l);
    if (r > 0.95 || r < -0.95) right[i] = Math.tanh(r);
  }

  return { left, right, sampleRate, duration };
}
