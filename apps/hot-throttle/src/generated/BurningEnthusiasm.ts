// Generated from decompiled/hot-throttle/scripts/BurningEnthusiasm.as
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { getClassByName } from "@cactusquid/flixel";
import { FlxGame } from "./org/flixel/FlxGame.ts";

export class BurningEnthusiasm extends FlxGame {
  static override toString(): string { return "[class BurningEnthusiasm]"; }
  constructor() {
    super(400, 300, (getClassByName("MenuState") as any), 2);
    this.graphics.clear();
    this.showLogo = false;
  }
}
