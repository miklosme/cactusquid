// Pure-TypeScript MPEG audio (MP3) duration calculator in milliseconds.
// Scans MPEG frame headers (skipping ID3v2 tags) so `Sound.length` is exact
// synchronously without needing native codecs in headless tests.

// Bitrate tables in kbps, indexed by [versionGroup][layerIndex][bitrateIndex].
// versionGroup: 0 = MPEG1, 1 = MPEG2 / MPEG2.5
// layerIndex: 0 = Layer I, 1 = Layer II, 2 = Layer III
const BITRATES: readonly (readonly (readonly number[])[])[] = [
  [
    [0, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384, 416, 448, 0],
    [0, 32, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 384, 0],
    [0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320, 0],
  ],
  [
    [0, 32, 48, 56, 64, 80, 96, 112, 128, 144, 160, 176, 192, 224, 256, 0],
    [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
    [0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160, 0],
  ],
];

// Sample rates in Hz, indexed by [mpegVersionBits][sampleRateIndex].
// mpegVersionBits: 0 = MPEG2.5, 1 = reserved, 2 = MPEG2, 3 = MPEG1
const SAMPLE_RATES: readonly (readonly number[])[] = [
  [11025, 12000, 8000, 0],
  [0, 0, 0, 0],
  [22050, 24000, 16000, 0],
  [44100, 48000, 32000, 0],
];

/** Returns the duration of an MP3 byte buffer in milliseconds, or 0 if no valid MPEG frames exist. */
export function mp3DurationMs(bytes: Uint8Array): number {
  const len = bytes.length;
  let offset = 0;

  // Skip leading ID3v2 tag if present.
  if (len >= 10 && bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) {
    const tagSize =
      ((bytes[6]! & 0x7f) << 21) |
      ((bytes[7]! & 0x7f) << 14) |
      ((bytes[8]! & 0x7f) << 7) |
      (bytes[9]! & 0x7f);
    const hasFooter = (bytes[5]! & 0x10) !== 0;
    offset = 10 + tagSize + (hasFooter ? 10 : 0);
  }

  let totalMs = 0;
  while (offset + 4 <= len) {
    const b0 = bytes[offset]!;
    const b1 = bytes[offset + 1]!;
    if (b0 !== 0xff || (b1 & 0xe0) !== 0xe0) {
      offset++;
      continue;
    }

    const versionBits = (b1 >> 3) & 0x03;
    const layerBits = (b1 >> 1) & 0x03;
    const b2 = bytes[offset + 2]!;
    const bitrateIdx = (b2 >> 4) & 0x0f;
    const sampleRateIdx = (b2 >> 2) & 0x03;
    const padding = (b2 >> 1) & 0x01;

    if (versionBits === 1 || layerBits === 0 || bitrateIdx === 0 || bitrateIdx === 15 || sampleRateIdx === 3) {
      offset++;
      continue;
    }

    const versionGroup = versionBits === 3 ? 0 : 1;
    const layerIdx = 3 - layerBits; // 3->0 (Layer I), 2->1 (Layer II), 1->2 (Layer III)
    const bitrate = BITRATES[versionGroup]![layerIdx]![bitrateIdx]! * 1000;
    const sampleRate = SAMPLE_RATES[versionBits]![sampleRateIdx]!;
    if (bitrate <= 0 || sampleRate <= 0) {
      offset++;
      continue;
    }

    let samplesPerFrame: number;
    let frameSize: number;
    if (layerIdx === 0) {
      samplesPerFrame = 384;
      frameSize = Math.floor(((12 * bitrate) / sampleRate + padding) * 4);
    } else if (layerIdx === 1) {
      samplesPerFrame = 1152;
      frameSize = Math.floor((144 * bitrate) / sampleRate + padding);
    } else {
      samplesPerFrame = versionBits === 3 ? 1152 : 576;
      const coeff = versionBits === 3 ? 144 : 72;
      frameSize = Math.floor((coeff * bitrate) / sampleRate + padding);
    }

    if (frameSize < 4) {
      offset++;
      continue;
    }

    totalMs += (samplesPerFrame / sampleRate) * 1000;
    offset += frameSize;
  }

  return totalMs;
}
