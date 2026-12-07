// Extracts a compact, valid SoundFont 2 (.sf2) subset from a full General MIDI SF2 file,
// keeping only the presets and key ranges used by the games' MIDI files, downsampled to
// 22.05 kHz (matching Windows Microsoft GS Wavetable Synth).
//
// Usage:
//   bun scripts/extract-soundfont.ts <input.sf2> <output.sf2> [--rate 22050]
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";

/**
 * Exact melodic GM programs (bank 0) and played note ranges across all 5 MIDI dumps:
 * - ted-s-wet-adventure/dump/sounds/sound1.mid: progs 4, 10, 56 + drums 45, 47, 48, 50
 * - nordic-game-jam-the-game/dump/sounds/sndTitle.mid: progs 48, 57
 * - nordic-game-jam-the-game/dump/sounds/sndEat.mid: progs 11, 12 + drums 40, 45, 50, 52, 53, 55, 57
 * - nordic-game-jam-the-game/dump/sounds/sndGreg.mid: progs 4, 37, 56, 60, 61, 66, 67 + drums 61, 62, 69
 * - nordic-game-jam-the-game/dump/sounds/sndKeita.mid: progs 0, 48, 73
 */
const MELODIC_PRESETS: Record<number, [number, number]> = {
  0: [65, 72],  // Acoustic Grand Piano
  4: [60, 79],  // Electric Piano 1
  10: [66, 66], // Music Box
  11: [47, 89], // Vibraphone
  12: [59, 88], // Marimba
  37: [31, 58], // Slap Bass 2
  48: [28, 74], // String Ensemble 1
  56: [58, 67], // Trumpet
  57: [40, 86], // Trombone
  60: [58, 67], // French Horn
  61: [82, 94], // Brass Section
  66: [58, 94], // Tenor Sax
  67: [52, 63], // Baritone Sax
  73: [65, 74], // Flute
};

const DRUM_KEYS = new Set([40, 45, 47, 48, 50, 52, 53, 55, 57, 61, 62, 69]);

interface Gen { oper: number; amount: number; }
interface Zone { gens: Gen[]; }
interface Phdr { name: string; preset: number; bank: number; bagNdx: number; }
interface Inst { name: string; bagNdx: number; }
interface Shdr {
  name: string;
  start: number;
  end: number;
  startLoop: number;
  endLoop: number;
  sampleRate: number;
  originalPitch: number;
  pitchCorrection: number;
  sampleLink: number;
  sampleType: number;
}

function readFourCC(buf: Uint8Array, off: number): string {
  return String.fromCharCode(buf[off]!, buf[off + 1]!, buf[off + 2]!, buf[off + 3]!);
}

function readStr(buf: Uint8Array, off: number, len: number): string {
  let end = off;
  while (end < off + len && buf[end] !== 0) end++;
  return new TextDecoder("latin1").decode(buf.subarray(off, end));
}

function findChunks(buf: Uint8Array, start: number, end: number): Map<string, { off: number; size: number }> {
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  const map = new Map<string, { off: number; size: number }>();
  let p = start;
  while (p + 8 <= end) {
    const id = readFourCC(buf, p);
    const size = dv.getUint32(p + 4, true);
    if (id === "LIST") {
      const listType = readFourCC(buf, p + 8);
      map.set(`LIST:${listType}`, { off: p + 12, size: size - 4 });
    } else {
      map.set(id, { off: p + 8, size });
    }
    p += 8 + size + (size & 1);
  }
  return map;
}

const getRange = (gens: Gen[], oper: number): [number, number] => {
  const g = gens.find((x) => x.oper === oper);
  return g ? [g.amount & 0xff, (g.amount >> 8) & 0xff] : [0, 127];
};

function extractSf2(inputPath: string, outputPath: string, targetRate: number): void {
  const buf = new Uint8Array(readFileSync(inputPath));
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  if (readFourCC(buf, 0) !== "RIFF" || readFourCC(buf, 8) !== "sfbk") {
    throw new Error("Not a valid SF2 file");
  }
  const top = findChunks(buf, 12, buf.length);
  const sdta = top.get("LIST:sdta")!;
  const pdta = top.get("LIST:pdta")!;
  const sdtaChunks = findChunks(buf, sdta.off, sdta.off + sdta.size);
  const pdtaChunks = findChunks(buf, pdta.off, pdta.off + pdta.size);

  const smplChunk = sdtaChunks.get("smpl")!;
  const smpl = new Int16Array(buf.buffer, buf.byteOffset + smplChunk.off, smplChunk.size / 2);

  const phdrC = pdtaChunks.get("phdr")!;
  const phdrs: Phdr[] = [];
  for (let p = phdrC.off; p < phdrC.off + phdrC.size; p += 38) {
    phdrs.push({
      name: readStr(buf, p, 20),
      preset: dv.getUint16(p + 20, true),
      bank: dv.getUint16(p + 22, true),
      bagNdx: dv.getUint16(p + 24, true),
    });
  }

  const pbagC = pdtaChunks.get("pbag")!;
  const pbags: number[] = [];
  for (let p = pbagC.off; p < pbagC.off + pbagC.size; p += 4) pbags.push(dv.getUint16(p, true));

  const pgenC = pdtaChunks.get("pgen")!;
  const pgens: Gen[] = [];
  for (let p = pgenC.off; p < pgenC.off + pgenC.size; p += 4) {
    pgens.push({ oper: dv.getUint16(p, true), amount: dv.getUint16(p + 2, true) });
  }

  const instC = pdtaChunks.get("inst")!;
  const insts: Inst[] = [];
  for (let p = instC.off; p < instC.off + instC.size; p += 22) {
    insts.push({ name: readStr(buf, p, 20), bagNdx: dv.getUint16(p + 20, true) });
  }

  const ibagC = pdtaChunks.get("ibag")!;
  const ibags: number[] = [];
  for (let p = ibagC.off; p < ibagC.off + ibagC.size; p += 4) ibags.push(dv.getUint16(p, true));

  const igenC = pdtaChunks.get("igen")!;
  const igens: Gen[] = [];
  for (let p = igenC.off; p < igenC.off + igenC.size; p += 4) {
    igens.push({ oper: dv.getUint16(p, true), amount: dv.getUint16(p + 2, true) });
  }

  const shdrC = pdtaChunks.get("shdr")!;
  const shdrs: Shdr[] = [];
  for (let p = shdrC.off; p < shdrC.off + shdrC.size; p += 46) {
    shdrs.push({
      name: readStr(buf, p, 20),
      start: dv.getUint32(p + 20, true),
      end: dv.getUint32(p + 24, true),
      startLoop: dv.getUint32(p + 28, true),
      endLoop: dv.getUint32(p + 32, true),
      sampleRate: dv.getUint32(p + 36, true),
      originalPitch: buf[p + 40]!,
      pitchCorrection: dv.getInt8(p + 41),
      sampleLink: dv.getUint16(p + 42, true),
      sampleType: dv.getUint16(p + 44, true),
    });
  }

  const outPhdrs: { name: string; preset: number; bank: number; zones: Zone[] }[] = [];
  const outInsts: { name: string; zones: Zone[] }[] = [];
  const sampleMap = new Map<string, number>();
  const outSamples: { shdr: Shdr; pcm: Int16Array }[] = [];

  const remapSample = (oldIdx: number, sampleMode: number, pairedRightIdx?: number): number => {
    const key = `${oldIdx}:${pairedRightIdx ?? -1}:${sampleMode & 1}`;
    const existing = sampleMap.get(key);
    if (existing !== undefined) return existing;
    const s = shdrs[oldIdx]!;
    const looped = (sampleMode & 1) !== 0 && s.endLoop > s.startLoop + 16;
    const rawLen = s.end - s.start;
    let srcLen = rawLen;
    // If continuously looped, samples after endLoop + 8 are never reached.
    if (looped) {
      srcLen = Math.min(rawLen, s.endLoop - s.start + 8);
    } else {
      // Cap non-looped tails at 2.0 seconds to keep the web download small.
      srcLen = Math.min(rawLen, Math.round(s.sampleRate * 2.0));
    }
    const raw = smpl.subarray(s.start, s.start + srcLen);
    // If this is a left sample paired with a right sample that we dropped, downmix L+R to true mono.
    let monoRaw: Int16Array = raw;
    const rightIdx =
      pairedRightIdx !== undefined
        ? pairedRightIdx
        : s.sampleType === 4 && s.sampleLink < shdrs.length
          ? s.sampleLink
          : -1;
    if (rightIdx >= 0 && rightIdx < shdrs.length) {
      const right = shdrs[rightIdx];
      if (right && right.sampleRate === s.sampleRate && (pairedRightIdx !== undefined || right.sampleType === 2)) {
        const rightLen = Math.min(srcLen, right.end - right.start);
        const mixed = new Int16Array(srcLen);
        for (let i = 0; i < rightLen; i++) {
          mixed[i] = Math.round((raw[i]! + smpl[right.start + i]!) * 0.5);
        }
        for (let i = rightLen; i < srcLen; i++) mixed[i] = raw[i]!;
        monoRaw = mixed;
      }
    }
    let pcm: Int16Array;
    let rate = s.sampleRate;
    let startLoop = Math.max(0, s.startLoop - s.start);
    let endLoop = Math.max(startLoop, Math.min(srcLen, s.endLoop - s.start));

    if (targetRate > 0 && s.sampleRate > targetRate) {
      const ratio = s.sampleRate / targetRate;
      const newLen = Math.max(8, Math.round(monoRaw.length / ratio));
      pcm = new Int16Array(newLen);
      for (let i = 0; i < newLen; i++) {
        const pos = i * ratio;
        const i0 = Math.floor(pos);
        const i1 = Math.min(monoRaw.length - 1, i0 + 1);
        const f = pos - i0;
        pcm[i] = Math.round(monoRaw[i0]! * (1 - f) + monoRaw[i1]! * f);
      }
      rate = targetRate;
      startLoop = Math.max(0, Math.min(newLen - 1, Math.round(startLoop / ratio)));
      endLoop = Math.max(startLoop, Math.min(newLen, Math.round(endLoop / ratio)));
    } else {
      pcm = new Int16Array(monoRaw);
    }

    // Smooth fade-out if we truncated a non-looped sample
    if (!looped && srcLen < rawLen) {
      const fadeLen = Math.min(pcm.length, Math.round(rate * 0.1));
      for (let i = 0; i < fadeLen; i++) {
        const gain = 0.5 * (1 + Math.cos((Math.PI * i) / fadeLen));
        const idx = pcm.length - fadeLen + i;
        pcm[idx] = Math.round(pcm[idx]! * gain);
      }
    }

    const newIdx = outSamples.length;
    outSamples.push({
      shdr: {
        ...s,
        start: 0,
        end: pcm.length,
        startLoop,
        endLoop,
        sampleRate: rate,
        sampleLink: 0,
        sampleType: 1, // monoSample
      },
      pcm,
    });
    sampleMap.set(key, newIdx);
    return newIdx;
  };

  for (let pi = 0; pi < phdrs.length - 1; pi++) {
    const ph = phdrs[pi]!;
    const isDrum = ph.bank === 128 && ph.preset === 0;
    const melodicRange = ph.bank === 0 ? MELODIC_PRESETS[ph.preset] : undefined;
    if (!isDrum && !melodicRange) continue;

    const bagStart = ph.bagNdx;
    const bagEnd = phdrs[pi + 1]!.bagNdx;
    const pZones: Zone[] = [];

    // Find preset global zone (if any) and candidate instrument zones
    let pGlobal: Gen[] | null = null;
    interface PZoneInfo { gens: Gen[]; instIdx: number; kLo: number; kHi: number; vLo: number; vHi: number; }
    const pInstZones: PZoneInfo[] = [];

    for (let bi = bagStart; bi < bagEnd; bi++) {
      const gens = pgens.slice(pbags[bi]!, pbags[bi + 1]!);
      const instGen = gens.find((g) => g.oper === 41);
      if (!instGen) {
        if (bi === bagStart) pGlobal = gens;
        continue;
      }
      const [kLo, kHi] = getRange(gens, 43);
      const [vLo, vHi] = getRange(gens, 44);
      pInstZones.push({ gens, instIdx: instGen.amount, kLo, kHi, vLo, vHi });
    }

    // For multi-velocity presets, keep only the layer covering velocity 100 (or highest vel)
    const filteredPZones = pInstZones.filter((z) => z.vLo <= 100 && z.vHi >= 100);
    const chosenPZones = filteredPZones.length > 0 ? filteredPZones : pInstZones.slice(-1);

    if (pGlobal) pZones.push({ gens: pGlobal });

    for (const pz of chosenPZones) {
      const inst = insts[pz.instIdx]!;
      const iBagStart = inst.bagNdx;
      const iBagEnd = insts[pz.instIdx + 1]!.bagNdx;
      let iGlobal: Gen[] | null = null;
      const globalSampleMode = (() => {
        const g0 = igens.slice(ibags[iBagStart]!, ibags[iBagStart + 1]!);
        if (!g0.find((g) => g.oper === 53)) {
          return g0.find((g) => g.oper === 54)?.amount ?? 0;
        }
        return 0;
      })();

      interface IZoneInfo { gens: Gen[]; smpIdx: number; pairedRightIdx?: number; kLo: number; kHi: number; vLo: number; vHi: number; }
      const rawIZones: IZoneInfo[] = [];
      let droppedStereo = false;
      const toSigned16 = (u: number) => (u >= 0x8000 ? u - 0x10000 : u);

      for (let ibi = iBagStart; ibi < iBagEnd; ibi++) {
        const ig = igens.slice(ibags[ibi]!, ibags[ibi + 1]!);
        const smpGen = ig.find((g) => g.oper === 53);
        if (!smpGen) {
          if (ibi === iBagStart) iGlobal = ig;
          continue;
        }
        const oldSmp = shdrs[smpGen.amount]!;
        if (oldSmp.sampleType === 2) {
          droppedStereo = true;
          continue; // skip rightSample duplicate (downmixed into leftSample)
        }
        const [kLo, kHi] = getRange(ig, 43);
        const [vLo, vHi] = getRange(ig, 44);
        // Some stereo instruments (e.g. MuseScore_General Strings) store L/R pairs as two
        // monoSample zones with identical key/vel ranges where iGlobal sets pan=-500 and the
        // right zone sets pan=+500. Collapse those pairs to mono just like sampleType 4/2.
        const panGen = ig.find((g) => g.oper === 17);
        const globalPan = iGlobal?.find((g) => g.oper === 17);
        const effPan = panGen ? toSigned16(panGen.amount) : globalPan ? toSigned16(globalPan.amount) : 0;
        if (effPan === 500) {
          const mate = rawIZones.find(
            (z) => z.kLo === kLo && z.kHi === kHi && z.vLo === vLo && z.vHi === vHi && z.pairedRightIdx === undefined,
          );
          if (mate) {
            mate.pairedRightIdx = smpGen.amount;
            droppedStereo = true;
            continue;
          }
        }
        rawIZones.push({ gens: ig, smpIdx: smpGen.amount, kLo, kHi, vLo, vHi });
      }

      // Filter to velocity 100 layer (fallback to all if none match)
      let keptIZones: IZoneInfo[] = [];
      if (isDrum) {
        // For each needed drum key, pick one zone (preferring vel containing 100)
        for (const dk of DRUM_KEYS) {
          const matching = rawIZones.filter((z) => dk >= z.kLo && dk <= z.kHi);
          const v100 = matching.find((z) => z.vLo <= 100 && z.vHi >= 100) ?? matching[matching.length - 1];
          if (v100 && !keptIZones.includes(v100)) keptIZones.push(v100);
        }
      } else if (melodicRange) {
        // Filter overlapping key range and velocity 100
        const [rLo, rHi] = melodicRange;
        const inRange = rawIZones.filter((z) => z.kHi >= rLo && z.kLo <= rHi);
        const v100 = inRange.filter((z) => z.vLo <= 100 && z.vHi >= 100);
        const pool = (v100.length > 0 ? v100 : inRange).sort((a, b) => a.kLo - b.kLo);
        // Thin out dense multisamples: keep at most 1 sample every 9 semitones and widen keyRange to cover seamlessly
        for (const z of pool) {
          const prev = keptIZones[keptIZones.length - 1];
          if (!prev || z.kLo - prev.kLo >= 9) {
            keptIZones.push({ ...z });
          }
        }
        // Widen kept zones to cover [0..127] seamlessly with no gaps or overlaps.
        // Snapshot original bounds first so earlier mutations don't skew later midpoints.
        const origBounds = keptIZones.map((z) => ({ kLo: z.kLo, kHi: z.kHi }));
        for (let i = 0; i < keptIZones.length; i++) {
          const z = keptIZones[i]!;
          const lo = i === 0 ? 0 : keptIZones[i - 1]!.kHi + 1;
          const hi =
            i === keptIZones.length - 1
              ? 127
              : Math.min(127, Math.max(lo, Math.floor((origBounds[i]!.kHi + origBounds[i + 1]!.kLo) / 2)));
          z.kLo = lo;
          z.kHi = hi;
        }
      }

      if (keptIZones.length === 0) continue;
      const newIZones: Zone[] = [];
      const instCollapsedStereo = droppedStereo || keptIZones.some((iz) => shdrs[iz.smpIdx]!.sampleType !== 1);
      if (iGlobal) {
        const cleanedGlobal = instCollapsedStereo ? iGlobal.filter((g) => g.oper !== 17) : iGlobal;
        if (cleanedGlobal.length > 0) newIZones.push({ gens: cleanedGlobal });
      }

      for (const iz of keptIZones) {
        const mode = iz.gens.find((g) => g.oper === 54)?.amount ?? globalSampleMode;
        const oldSmp = shdrs[iz.smpIdx]!;
        const collapsedStereo = instCollapsedStereo || oldSmp.sampleType !== 1 || iz.pairedRightIdx !== undefined;
        const newSmpIdx = remapSample(iz.smpIdx, mode, iz.pairedRightIdx);
        // Strip velRange (so single layer covers 0..127), pan (gen 17) on collapsed stereo pairs
        // so left-channel hard-pan (-500) isn't kept as mono pan, and address offsets (invalid after resample).
        const stripped = iz.gens.filter(
          (g) =>
            g.oper !== 44 &&
            g.oper !== 43 &&
            g.oper !== 53 &&
            !(collapsedStereo && g.oper === 17) &&
            !(targetRate > 0 && (g.oper === 0 || g.oper === 1 || g.oper === 2 || g.oper === 3 || g.oper === 4 || g.oper === 12 || g.oper === 45 || g.oper === 50)),
        );
        // keyRange must be first generator if present; sampleID must be last
        const outGens: Gen[] = [
          { oper: 43, amount: (iz.kLo & 0xff) | ((iz.kHi & 0xff) << 8) },
          ...stripped,
          { oper: 53, amount: newSmpIdx },
        ];
        newIZones.push({ gens: outGens });
      }

      const newInstIdx = outInsts.length;
      outInsts.push({ name: inst.name, zones: newIZones });
      // Strip velRange on preset zone too so single layer covers all velocities
      const pFiltered = pz.gens.filter((g) => g.oper !== 44 && g.oper !== 41);
      pZones.push({ gens: [...pFiltered, { oper: 41, amount: newInstIdx }] });
    }

    if (pZones.length > 0) {
      outPhdrs.push({ name: ph.name, preset: ph.preset, bank: ph.bank, zones: pZones });
    }
  }

  // Build smpl buffer
  let totalSamples = 0;
  for (const s of outSamples) {
    s.shdr.start = totalSamples;
    s.shdr.end = totalSamples + s.pcm.length;
    s.shdr.startLoop = totalSamples + s.shdr.startLoop;
    s.shdr.endLoop = totalSamples + s.shdr.endLoop;
    totalSamples += s.pcm.length + 46;
  }
  const smplBytes = new Uint8Array(totalSamples * 2);
  const smplView = new Int16Array(smplBytes.buffer);
  for (const s of outSamples) smplView.set(s.pcm, s.shdr.start);

  const writeStr20 = (dst: Uint8Array, off: number, s: string) => {
    for (let i = 0; i < 20 && i < s.length; i++) dst[off + i] = s.charCodeAt(i) & 0x7f;
  };
  const makeChunk = (id: string, data: Uint8Array): Uint8Array => {
    const pad = data.length & 1;
    const out = new Uint8Array(8 + data.length + pad);
    for (let i = 0; i < 4; i++) out[i] = id.charCodeAt(i);
    new DataView(out.buffer).setUint32(4, data.length, true);
    out.set(data, 8);
    return out;
  };
  const makeList = (listType: string, chunks: Uint8Array[]): Uint8Array => {
    const bodyLen = 4 + chunks.reduce((s, c) => s + c.length, 0);
    const out = new Uint8Array(8 + bodyLen);
    out.set([0x4c, 0x49, 0x53, 0x54], 0);
    new DataView(out.buffer).setUint32(4, bodyLen, true);
    for (let i = 0; i < 4; i++) out[8 + i] = listType.charCodeAt(i);
    let p = 12;
    for (const c of chunks) { out.set(c, p); p += c.length; }
    return out;
  };
  const strChunk = (id: string, text: string): Uint8Array => {
    const raw = new TextEncoder().encode(text + "\0");
    const even = raw.length & 1 ? new Uint8Array([...raw, 0]) : raw;
    return makeChunk(id, even);
  };

  const ifil = new Uint8Array(4);
  new DataView(ifil.buffer).setUint16(0, 2, true);
  new DataView(ifil.buffer).setUint16(2, 1, true);
  const infoList = makeList("INFO", [
    makeChunk("ifil", ifil),
    strChunk("isng", "EMU8000"),
    strChunk("INAM", "MuseScore_General GM Subset"),
    strChunk("ICOP", "MIT License - FluidR3 / MuseScore_General"),
  ]);
  const sdtaList = makeList("sdta", [makeChunk("smpl", smplBytes)]);

  const outPgens: Gen[] = [];
  const outPbags: number[] = [];
  const phdrBytes = new Uint8Array((outPhdrs.length + 1) * 38);
  const phdrDv = new DataView(phdrBytes.buffer);
  for (let i = 0; i < outPhdrs.length; i++) {
    const p = outPhdrs[i]!;
    const off = i * 38;
    writeStr20(phdrBytes, off, p.name);
    phdrDv.setUint16(off + 20, p.preset, true);
    phdrDv.setUint16(off + 22, p.bank, true);
    phdrDv.setUint16(off + 24, outPbags.length, true);
    for (const z of p.zones) {
      outPbags.push(outPgens.length);
      for (const g of z.gens) outPgens.push(g);
    }
  }
  writeStr20(phdrBytes, outPhdrs.length * 38, "EOP");
  phdrDv.setUint16(outPhdrs.length * 38 + 24, outPbags.length, true);
  outPbags.push(outPgens.length);

  const pbagBytes = new Uint8Array(outPbags.length * 4);
  const pbagDv = new DataView(pbagBytes.buffer);
  for (let i = 0; i < outPbags.length; i++) pbagDv.setUint16(i * 4, outPbags[i]!, true);
  const pmodBytes = new Uint8Array(10);
  const pgenBytes = new Uint8Array((outPgens.length + 1) * 4);
  const pgenDv = new DataView(pgenBytes.buffer);
  for (let i = 0; i < outPgens.length; i++) {
    pgenDv.setUint16(i * 4, outPgens[i]!.oper, true);
    pgenDv.setUint16(i * 4 + 2, outPgens[i]!.amount, true);
  }

  const outIgens: Gen[] = [];
  const outIbags: number[] = [];
  const instBytes = new Uint8Array((outInsts.length + 1) * 22);
  const instDv = new DataView(instBytes.buffer);
  for (let i = 0; i < outInsts.length; i++) {
    const inst = outInsts[i]!;
    const off = i * 22;
    writeStr20(instBytes, off, inst.name);
    instDv.setUint16(off + 20, outIbags.length, true);
    for (const z of inst.zones) {
      outIbags.push(outIgens.length);
      for (const g of z.gens) outIgens.push(g);
    }
  }
  writeStr20(instBytes, outInsts.length * 22, "EOI");
  instDv.setUint16(outInsts.length * 22 + 20, outIbags.length, true);
  outIbags.push(outIgens.length);

  const ibagBytes = new Uint8Array(outIbags.length * 4);
  const ibagDv = new DataView(ibagBytes.buffer);
  for (let i = 0; i < outIbags.length; i++) ibagDv.setUint16(i * 4, outIbags[i]!, true);
  const imodBytes = new Uint8Array(10);
  const igenBytes = new Uint8Array((outIgens.length + 1) * 4);
  const igenDv = new DataView(igenBytes.buffer);
  for (let i = 0; i < outIgens.length; i++) {
    igenDv.setUint16(i * 4, outIgens[i]!.oper, true);
    igenDv.setUint16(i * 4 + 2, outIgens[i]!.amount, true);
  }

  const shdrBytes = new Uint8Array((outSamples.length + 1) * 46);
  const shdrDv = new DataView(shdrBytes.buffer);
  for (let i = 0; i < outSamples.length; i++) {
    const s = outSamples[i]!.shdr;
    const off = i * 46;
    writeStr20(shdrBytes, off, s.name);
    shdrDv.setUint32(off + 20, s.start, true);
    shdrDv.setUint32(off + 24, s.end, true);
    shdrDv.setUint32(off + 28, s.startLoop, true);
    shdrDv.setUint32(off + 32, s.endLoop, true);
    shdrDv.setUint32(off + 36, s.sampleRate, true);
    shdrBytes[off + 40] = s.originalPitch;
    shdrDv.setInt8(off + 41, s.pitchCorrection);
    shdrDv.setUint16(off + 42, s.sampleLink, true);
    shdrDv.setUint16(off + 44, s.sampleType, true);
  }
  writeStr20(shdrBytes, outSamples.length * 46, "EOS");

  const pdtaList = makeList("pdta", [
    makeChunk("phdr", phdrBytes),
    makeChunk("pbag", pbagBytes),
    makeChunk("pmod", pmodBytes),
    makeChunk("pgen", pgenBytes),
    makeChunk("inst", instBytes),
    makeChunk("ibag", ibagBytes),
    makeChunk("imod", imodBytes),
    makeChunk("igen", igenBytes),
    makeChunk("shdr", shdrBytes),
  ]);

  const riffBodyLen = 4 + infoList.length + sdtaList.length + pdtaList.length;
  const out = new Uint8Array(8 + riffBodyLen);
  out.set([0x52, 0x49, 0x46, 0x46], 0);
  new DataView(out.buffer).setUint32(4, riffBodyLen, true);
  out.set([0x73, 0x66, 0x62, 0x6b], 8);
  let p = 12;
  out.set(infoList, p); p += infoList.length;
  out.set(sdtaList, p); p += sdtaList.length;
  out.set(pdtaList, p);

  mkdirSync(dirname(outputPath), { recursive: true });
  writeFileSync(outputPath, out);
  console.log(
    `Extracted ${outPhdrs.length} presets, ${outInsts.length} instruments, ${outSamples.length} samples -> ${outputPath} (${(out.length / 1024).toFixed(1)} KB)`,
  );
}

const args = process.argv.slice(2);
if (args.length < 2) {
  console.error("Usage: bun scripts/extract-soundfont.ts <input.sf2> <output.sf2> [--rate 22050]");
  process.exit(1);
}
const rateIdx = args.indexOf("--rate");
const rate = rateIdx >= 0 ? Number(args[rateIdx + 1]) : 22050;
extractSf2(args[0]!, args[1]!, rate);
