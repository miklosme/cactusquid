// Generated from decompiled/hot-throttle/scripts/TrackData.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.


export class TrackData {
  public bestTime: any = NaN;
  public bestPlace: any = 0;
  public bestLap: any = NaN;
  public unlocked: any = false;
  static toString(): string { return "[class TrackData]"; }
  constructor() {
    this.unlocked = false;
    this.bestPlace = 9999;
    this.bestTime = 9999;
    this.bestLap = 9999;
  }
}
