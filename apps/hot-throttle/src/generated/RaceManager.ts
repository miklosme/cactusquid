// Generated from decompiled/hot-throttle/scripts/RaceManager.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { AS3Array, as3SortOn } from "@cactusquid/flixel";

export class RaceManager {
  public racers: any = null;
  public waypoints: any = null;
  public checkedLast: any = 0;
  static toString(): string { return "[class RaceManager]"; }
  constructor(param1: any, param2: any) {
    this.racers = param1;
    this.waypoints = param2;
  }
  public update(): any {
    var _loc1_: any = 0;
    if (this.checkedLast > 0) {
      --this.checkedLast;
      return;
    }
    as3SortOn(this.racers.members, "raceCompletion", (AS3Array.NUMERIC ?? 0) | (AS3Array.DESCENDING ?? 0));
    _loc1_ = 0;
    while (_loc1_ < this.racers.members.length) {
      if (this.racers.members[_loc1_].currentLap <= this.racers.members[_loc1_].raceLaps) {
        this.racers.members[_loc1_].position = _loc1_ + 1;
      }
      _loc1_++;
    }
    this.checkedLast = 1;
  }
}
