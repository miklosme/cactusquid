/** Deterministic 32-bit PRNG (Mulberry32) for MMF2 Random() and random direction masks. */
export class MmfRng {
  private state: number;

  constructor(seed = 1) {
    this.state = (seed >>> 0) || 1;
  }

  getState(): number {
    return this.state;
  }

  setState(state: number): void {
    this.state = state >>> 0;
  }

  /** Next unsigned 32-bit integer. */
  nextU32(): number {
    let t = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return (t ^ (t >>> 14)) >>> 0;
  }

  /** Integer in [0, max). Returns 0 when max <= 0, matching MMF2 Random(). */
  nextInt(max: number): number {
    const bound = Math.trunc(max);
    if (bound <= 0) return 0;
    return this.nextU32() % bound;
  }

  /**
   * Picks an MMF2 0..31 direction from a 32-bit NEWDIRECTION / direction_at_start bitmask.
   * Matches mmfparser/player/movements/__init__.py:make_direction (0 or -1 -> any of 0..31).
   */
  pickDirection(mask: number): number {
    const m = mask | 0;
    if (m === 0 || m === -1) return this.nextInt(32);
    const bits: number[] = [];
    for (let d = 0; d < 32; d++) {
      if ((m & (1 << d)) !== 0) bits.push(d);
    }
    if (bits.length === 0) return 0;
    return bits[this.nextInt(bits.length)]!;
  }
}
