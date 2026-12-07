// Generated from decompiled/hot-throttle/symbolClass/symbols.csv
// Do not edit by hand; regenerate with `bun scripts/translate-as3.ts`.
import { BitmapAsset, SoundAsset, ByteArrayAsset, FontAsset, SpriteAsset } from "@cactusquid/flixel";

export interface EmbeddedAssetMeta {
  className: string;
  charId: string;
  kind: "image" | "sound" | "binary" | "font" | "other";
  path: string;
}

export const EMBEDDED_ASSETS: Record<string, EmbeddedAssetMeta> = {};

export class Assets_FontDialog extends FontAsset {
  static readonly assetId = "Assets_FontDialog";
  static readonly assetPath = "fonts/152_Assets_FontDialog_DIALOGFONT.ttf";
  static override toString(): string { return "[class Assets_FontDialog]"; }
  constructor() { super("Assets_FontDialog"); }
}
EMBEDDED_ASSETS["Assets_FontDialog"] = { className: "Assets_FontDialog", charId: "152", kind: "font", path: "fonts/152_Assets_FontDialog_DIALOGFONT.ttf" };
export class Assets_FontHolder extends SpriteAsset {
  static readonly assetId = "Assets_FontHolder";
  static readonly assetPath = "";
  static override toString(): string { return "[class Assets_FontHolder]"; }
  constructor() { super("Assets_FontHolder"); }
}
EMBEDDED_ASSETS["Assets_FontHolder"] = { className: "Assets_FontHolder", charId: "74", kind: "other", path: "" };
export class Assets_ImgLetterboxes extends BitmapAsset {
  static readonly assetId = "Assets_ImgLetterboxes";
  static readonly assetPath = "images/233_Assets_ImgLetterboxes.png";
  static override toString(): string { return "[class Assets_ImgLetterboxes]"; }
  constructor() { super("Assets_ImgLetterboxes"); }
}
EMBEDDED_ASSETS["Assets_ImgLetterboxes"] = { className: "Assets_ImgLetterboxes", charId: "233", kind: "image", path: "images/233_Assets_ImgLetterboxes.png" };
export class Assets_SndBeerExplode extends SoundAsset {
  static readonly assetId = "Assets_SndBeerExplode";
  static readonly assetPath = "sounds/91_Assets_SndBeerExplode_Assets_SndBeerExplode.mp3";
  static override toString(): string { return "[class Assets_SndBeerExplode]"; }
  constructor() { super("Assets_SndBeerExplode"); }
}
EMBEDDED_ASSETS["Assets_SndBeerExplode"] = { className: "Assets_SndBeerExplode", charId: "91", kind: "sound", path: "sounds/91_Assets_SndBeerExplode_Assets_SndBeerExplode.mp3" };
export class Assets_SndCheckpoint extends SoundAsset {
  static readonly assetId = "Assets_SndCheckpoint";
  static readonly assetPath = "sounds/87_Assets_SndCheckpoint_Assets_SndCheckpoint.mp3";
  static override toString(): string { return "[class Assets_SndCheckpoint]"; }
  constructor() { super("Assets_SndCheckpoint"); }
}
EMBEDDED_ASSETS["Assets_SndCheckpoint"] = { className: "Assets_SndCheckpoint", charId: "87", kind: "sound", path: "sounds/87_Assets_SndCheckpoint_Assets_SndCheckpoint.mp3" };
export class Assets_SndDogBark1 extends SoundAsset {
  static readonly assetId = "Assets_SndDogBark1";
  static readonly assetPath = "sounds/81_Assets_SndDogBark1_Assets_SndDogBark1.mp3";
  static override toString(): string { return "[class Assets_SndDogBark1]"; }
  constructor() { super("Assets_SndDogBark1"); }
}
EMBEDDED_ASSETS["Assets_SndDogBark1"] = { className: "Assets_SndDogBark1", charId: "81", kind: "sound", path: "sounds/81_Assets_SndDogBark1_Assets_SndDogBark1.mp3" };
export class Assets_SndDogBark2 extends SoundAsset {
  static readonly assetId = "Assets_SndDogBark2";
  static readonly assetPath = "sounds/79_Assets_SndDogBark2_Assets_SndDogBark2.mp3";
  static override toString(): string { return "[class Assets_SndDogBark2]"; }
  constructor() { super("Assets_SndDogBark2"); }
}
EMBEDDED_ASSETS["Assets_SndDogBark2"] = { className: "Assets_SndDogBark2", charId: "79", kind: "sound", path: "sounds/79_Assets_SndDogBark2_Assets_SndDogBark2.mp3" };
export class Assets_SndDogBark3 extends SoundAsset {
  static readonly assetId = "Assets_SndDogBark3";
  static readonly assetPath = "sounds/85_Assets_SndDogBark3_Assets_SndDogBark3.mp3";
  static override toString(): string { return "[class Assets_SndDogBark3]"; }
  constructor() { super("Assets_SndDogBark3"); }
}
EMBEDDED_ASSETS["Assets_SndDogBark3"] = { className: "Assets_SndDogBark3", charId: "85", kind: "sound", path: "sounds/85_Assets_SndDogBark3_Assets_SndDogBark3.mp3" };
export class Assets_SndDogBark4 extends SoundAsset {
  static readonly assetId = "Assets_SndDogBark4";
  static readonly assetPath = "sounds/82_Assets_SndDogBark4_Assets_SndDogBark4.mp3";
  static override toString(): string { return "[class Assets_SndDogBark4]"; }
  constructor() { super("Assets_SndDogBark4"); }
}
EMBEDDED_ASSETS["Assets_SndDogBark4"] = { className: "Assets_SndDogBark4", charId: "82", kind: "sound", path: "sounds/82_Assets_SndDogBark4_Assets_SndDogBark4.mp3" };
export class Assets_SndFart1 extends SoundAsset {
  static readonly assetId = "Assets_SndFart1";
  static readonly assetPath = "sounds/67_Assets_SndFart1_Assets_SndFart1.mp3";
  static override toString(): string { return "[class Assets_SndFart1]"; }
  constructor() { super("Assets_SndFart1"); }
}
EMBEDDED_ASSETS["Assets_SndFart1"] = { className: "Assets_SndFart1", charId: "67", kind: "sound", path: "sounds/67_Assets_SndFart1_Assets_SndFart1.mp3" };
export class Assets_SndFart2 extends SoundAsset {
  static readonly assetId = "Assets_SndFart2";
  static readonly assetPath = "sounds/70_Assets_SndFart2_Assets_SndFart2.mp3";
  static override toString(): string { return "[class Assets_SndFart2]"; }
  constructor() { super("Assets_SndFart2"); }
}
EMBEDDED_ASSETS["Assets_SndFart2"] = { className: "Assets_SndFart2", charId: "70", kind: "sound", path: "sounds/70_Assets_SndFart2_Assets_SndFart2.mp3" };
export class Assets_SndFart3 extends SoundAsset {
  static readonly assetId = "Assets_SndFart3";
  static readonly assetPath = "sounds/71_Assets_SndFart3_Assets_SndFart3.mp3";
  static override toString(): string { return "[class Assets_SndFart3]"; }
  constructor() { super("Assets_SndFart3"); }
}
EMBEDDED_ASSETS["Assets_SndFart3"] = { className: "Assets_SndFart3", charId: "71", kind: "sound", path: "sounds/71_Assets_SndFart3_Assets_SndFart3.mp3" };
export class Assets_SndHitWall extends SoundAsset {
  static readonly assetId = "Assets_SndHitWall";
  static readonly assetPath = "sounds/80_Assets_SndHitWall_Assets_SndHitWall.mp3";
  static override toString(): string { return "[class Assets_SndHitWall]"; }
  constructor() { super("Assets_SndHitWall"); }
}
EMBEDDED_ASSETS["Assets_SndHitWall"] = { className: "Assets_SndHitWall", charId: "80", kind: "sound", path: "sounds/80_Assets_SndHitWall_Assets_SndHitWall.mp3" };
export class Assets_SndLevelUp extends SoundAsset {
  static readonly assetId = "Assets_SndLevelUp";
  static readonly assetPath = "sounds/89_Assets_SndLevelUp_Assets_SndLevelUp.mp3";
  static override toString(): string { return "[class Assets_SndLevelUp]"; }
  constructor() { super("Assets_SndLevelUp"); }
}
EMBEDDED_ASSETS["Assets_SndLevelUp"] = { className: "Assets_SndLevelUp", charId: "89", kind: "sound", path: "sounds/89_Assets_SndLevelUp_Assets_SndLevelUp.mp3" };
export class Assets_SndLevelUp2 extends SoundAsset {
  static readonly assetId = "Assets_SndLevelUp2";
  static readonly assetPath = "sounds/65_Assets_SndLevelUp2_Assets_SndLevelUp2.mp3";
  static override toString(): string { return "[class Assets_SndLevelUp2]"; }
  constructor() { super("Assets_SndLevelUp2"); }
}
EMBEDDED_ASSETS["Assets_SndLevelUp2"] = { className: "Assets_SndLevelUp2", charId: "65", kind: "sound", path: "sounds/65_Assets_SndLevelUp2_Assets_SndLevelUp2.mp3" };
export class Assets_SndMenuChange extends SoundAsset {
  static readonly assetId = "Assets_SndMenuChange";
  static readonly assetPath = "sounds/66_Assets_SndMenuChange_Assets_SndMenuChange.mp3";
  static override toString(): string { return "[class Assets_SndMenuChange]"; }
  constructor() { super("Assets_SndMenuChange"); }
}
EMBEDDED_ASSETS["Assets_SndMenuChange"] = { className: "Assets_SndMenuChange", charId: "66", kind: "sound", path: "sounds/66_Assets_SndMenuChange_Assets_SndMenuChange.mp3" };
export class Assets_SndMenuDenied extends SoundAsset {
  static readonly assetId = "Assets_SndMenuDenied";
  static readonly assetPath = "sounds/78_Assets_SndMenuDenied_Assets_SndMenuDenied.mp3";
  static override toString(): string { return "[class Assets_SndMenuDenied]"; }
  constructor() { super("Assets_SndMenuDenied"); }
}
EMBEDDED_ASSETS["Assets_SndMenuDenied"] = { className: "Assets_SndMenuDenied", charId: "78", kind: "sound", path: "sounds/78_Assets_SndMenuDenied_Assets_SndMenuDenied.mp3" };
export class Assets_SndMuscleManBounce extends SoundAsset {
  static readonly assetId = "Assets_SndMuscleManBounce";
  static readonly assetPath = "sounds/77_Assets_SndMuscleManBounce_Assets_SndMuscleManBounce.mp3";
  static override toString(): string { return "[class Assets_SndMuscleManBounce]"; }
  constructor() { super("Assets_SndMuscleManBounce"); }
}
EMBEDDED_ASSETS["Assets_SndMuscleManBounce"] = { className: "Assets_SndMuscleManBounce", charId: "77", kind: "sound", path: "sounds/77_Assets_SndMuscleManBounce_Assets_SndMuscleManBounce.mp3" };
export class Assets_SndOldManFall extends SoundAsset {
  static readonly assetId = "Assets_SndOldManFall";
  static readonly assetPath = "sounds/86_Assets_SndOldManFall_Assets_SndOldManFall.mp3";
  static override toString(): string { return "[class Assets_SndOldManFall]"; }
  constructor() { super("Assets_SndOldManFall"); }
}
EMBEDDED_ASSETS["Assets_SndOldManFall"] = { className: "Assets_SndOldManFall", charId: "86", kind: "sound", path: "sounds/86_Assets_SndOldManFall_Assets_SndOldManFall.mp3" };
export class Assets_SndPickUpPowerup extends SoundAsset {
  static readonly assetId = "Assets_SndPickUpPowerup";
  static readonly assetPath = "sounds/83_Assets_SndPickUpPowerup_Assets_SndPickUpPowerup.mp3";
  static override toString(): string { return "[class Assets_SndPickUpPowerup]"; }
  constructor() { super("Assets_SndPickUpPowerup"); }
}
EMBEDDED_ASSETS["Assets_SndPickUpPowerup"] = { className: "Assets_SndPickUpPowerup", charId: "83", kind: "sound", path: "sounds/83_Assets_SndPickUpPowerup_Assets_SndPickUpPowerup.mp3" };
export class Assets_SndRevItUp extends SoundAsset {
  static readonly assetId = "Assets_SndRevItUp";
  static readonly assetPath = "sounds/88_Assets_SndRevItUp_Assets_SndRevItUp.mp3";
  static override toString(): string { return "[class Assets_SndRevItUp]"; }
  constructor() { super("Assets_SndRevItUp"); }
}
EMBEDDED_ASSETS["Assets_SndRevItUp"] = { className: "Assets_SndRevItUp", charId: "88", kind: "sound", path: "sounds/88_Assets_SndRevItUp_Assets_SndRevItUp.mp3" };
export class Assets_SndShit extends SoundAsset {
  static readonly assetId = "Assets_SndShit";
  static readonly assetPath = "sounds/90_Assets_SndShit_Assets_SndShit.mp3";
  static override toString(): string { return "[class Assets_SndShit]"; }
  constructor() { super("Assets_SndShit"); }
}
EMBEDDED_ASSETS["Assets_SndShit"] = { className: "Assets_SndShit", charId: "90", kind: "sound", path: "sounds/90_Assets_SndShit_Assets_SndShit.mp3" };
export class Assets_SndShit2 extends SoundAsset {
  static readonly assetId = "Assets_SndShit2";
  static readonly assetPath = "sounds/76_Assets_SndShit2_Assets_SndShit2.mp3";
  static override toString(): string { return "[class Assets_SndShit2]"; }
  constructor() { super("Assets_SndShit2"); }
}
EMBEDDED_ASSETS["Assets_SndShit2"] = { className: "Assets_SndShit2", charId: "76", kind: "sound", path: "sounds/76_Assets_SndShit2_Assets_SndShit2.mp3" };
export class Assets_SndThrowBeer extends SoundAsset {
  static readonly assetId = "Assets_SndThrowBeer";
  static readonly assetPath = "sounds/68_Assets_SndThrowBeer_Assets_SndThrowBeer.mp3";
  static override toString(): string { return "[class Assets_SndThrowBeer]"; }
  constructor() { super("Assets_SndThrowBeer"); }
}
EMBEDDED_ASSETS["Assets_SndThrowBeer"] = { className: "Assets_SndThrowBeer", charId: "68", kind: "sound", path: "sounds/68_Assets_SndThrowBeer_Assets_SndThrowBeer.mp3" };
export class Assets_SndThrowKnife extends SoundAsset {
  static readonly assetId = "Assets_SndThrowKnife";
  static readonly assetPath = "sounds/69_Assets_SndThrowKnife_Assets_SndThrowKnife.mp3";
  static override toString(): string { return "[class Assets_SndThrowKnife]"; }
  constructor() { super("Assets_SndThrowKnife"); }
}
EMBEDDED_ASSETS["Assets_SndThrowKnife"] = { className: "Assets_SndThrowKnife", charId: "69", kind: "sound", path: "sounds/69_Assets_SndThrowKnife_Assets_SndThrowKnife.mp3" };
export class Assets_SndTrashCan extends SoundAsset {
  static readonly assetId = "Assets_SndTrashCan";
  static readonly assetPath = "sounds/75_Assets_SndTrashCan_Assets_SndTrashCan.mp3";
  static override toString(): string { return "[class Assets_SndTrashCan]"; }
  constructor() { super("Assets_SndTrashCan"); }
}
EMBEDDED_ASSETS["Assets_SndTrashCan"] = { className: "Assets_SndTrashCan", charId: "75", kind: "sound", path: "sounds/75_Assets_SndTrashCan_Assets_SndTrashCan.mp3" };
export class Assets_SndWin extends SoundAsset {
  static readonly assetId = "Assets_SndWin";
  static readonly assetPath = "sounds/84_Assets_SndWin_Assets_SndWin.mp3";
  static override toString(): string { return "[class Assets_SndWin]"; }
  constructor() { super("Assets_SndWin"); }
}
EMBEDDED_ASSETS["Assets_SndWin"] = { className: "Assets_SndWin", charId: "84", kind: "sound", path: "sounds/84_Assets_SndWin_Assets_SndWin.mp3" };
export class Barricade_ImgBarricade extends BitmapAsset {
  static readonly assetId = "Barricade_ImgBarricade";
  static readonly assetPath = "images/221_Barricade_ImgBarricade.png";
  static override toString(): string { return "[class Barricade_ImgBarricade]"; }
  constructor() { super("Barricade_ImgBarricade"); }
}
EMBEDDED_ASSETS["Barricade_ImgBarricade"] = { className: "Barricade_ImgBarricade", charId: "221", kind: "image", path: "images/221_Barricade_ImgBarricade.png" };
export class BeachCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "BeachCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/95_BeachCutscene_CutsceneMusic_BeachCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class BeachCutscene_CutsceneMusic]"; }
  constructor() { super("BeachCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["BeachCutscene_CutsceneMusic"] = { className: "BeachCutscene_CutsceneMusic", charId: "95", kind: "sound", path: "sounds/95_BeachCutscene_CutsceneMusic_BeachCutscene_CutsceneMusic.mp3" };
export class BeachCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "BeachCutscene_ImgBG";
  static readonly assetPath = "images/131.png";
  static override toString(): string { return "[class BeachCutscene_ImgBG]"; }
  constructor() { super("BeachCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["BeachCutscene_ImgBG"] = { className: "BeachCutscene_ImgBG", charId: "131", kind: "image", path: "images/131.png" };
export class BeachCutscene_ImgCensored extends BitmapAsset {
  static readonly assetId = "BeachCutscene_ImgCensored";
  static readonly assetPath = "images/253_BeachCutscene_ImgCensored.png";
  static override toString(): string { return "[class BeachCutscene_ImgCensored]"; }
  constructor() { super("BeachCutscene_ImgCensored"); }
}
EMBEDDED_ASSETS["BeachCutscene_ImgCensored"] = { className: "BeachCutscene_ImgCensored", charId: "253", kind: "image", path: "images/253_BeachCutscene_ImgCensored.png" };
export class BeachCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "BeachCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class BeachCutscene_ImgMoreGames]"; }
  constructor() { super("BeachCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["BeachCutscene_ImgMoreGames"] = { className: "BeachCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class BeachCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "BeachCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class BeachCutscene_ImgMoreGames2]"; }
  constructor() { super("BeachCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["BeachCutscene_ImgMoreGames2"] = { className: "BeachCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class BeachCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "BeachCutscene_ImgTalkers";
  static readonly assetPath = "images/273_BeachCutscene_ImgTalkers.png";
  static override toString(): string { return "[class BeachCutscene_ImgTalkers]"; }
  constructor() { super("BeachCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["BeachCutscene_ImgTalkers"] = { className: "BeachCutscene_ImgTalkers", charId: "273", kind: "image", path: "images/273_BeachCutscene_ImgTalkers.png" };
export class BeachObstacle_ImgEmptySunchair extends BitmapAsset {
  static readonly assetId = "BeachObstacle_ImgEmptySunchair";
  static readonly assetPath = "images/155_BeachObstacle_ImgEmptySunchair.png";
  static override toString(): string { return "[class BeachObstacle_ImgEmptySunchair]"; }
  constructor() { super("BeachObstacle_ImgEmptySunchair"); }
}
EMBEDDED_ASSETS["BeachObstacle_ImgEmptySunchair"] = { className: "BeachObstacle_ImgEmptySunchair", charId: "155", kind: "image", path: "images/155_BeachObstacle_ImgEmptySunchair.png" };
export class BeachObstacle_ImgGirlInSunchair extends BitmapAsset {
  static readonly assetId = "BeachObstacle_ImgGirlInSunchair";
  static readonly assetPath = "images/282_BeachObstacle_ImgGirlInSunchair.png";
  static override toString(): string { return "[class BeachObstacle_ImgGirlInSunchair]"; }
  constructor() { super("BeachObstacle_ImgGirlInSunchair"); }
}
EMBEDDED_ASSETS["BeachObstacle_ImgGirlInSunchair"] = { className: "BeachObstacle_ImgGirlInSunchair", charId: "282", kind: "image", path: "images/282_BeachObstacle_ImgGirlInSunchair.png" };
export class BeachObstacle_ImgParasol extends BitmapAsset {
  static readonly assetId = "BeachObstacle_ImgParasol";
  static readonly assetPath = "images/200_BeachObstacle_ImgParasol.png";
  static override toString(): string { return "[class BeachObstacle_ImgParasol]"; }
  constructor() { super("BeachObstacle_ImgParasol"); }
}
EMBEDDED_ASSETS["BeachObstacle_ImgParasol"] = { className: "BeachObstacle_ImgParasol", charId: "200", kind: "image", path: "images/200_BeachObstacle_ImgParasol.png" };
export class BeachOutroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "BeachOutroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/92_BeachOutroCutscene_CutsceneMusic_BeachOutroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class BeachOutroCutscene_CutsceneMusic]"; }
  constructor() { super("BeachOutroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["BeachOutroCutscene_CutsceneMusic"] = { className: "BeachOutroCutscene_CutsceneMusic", charId: "92", kind: "sound", path: "sounds/92_BeachOutroCutscene_CutsceneMusic_BeachOutroCutscene_CutsceneMusic.mp3" };
export class BeachOutroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "BeachOutroCutscene_ImgBG";
  static readonly assetPath = "images/131.png";
  static override toString(): string { return "[class BeachOutroCutscene_ImgBG]"; }
  constructor() { super("BeachOutroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["BeachOutroCutscene_ImgBG"] = { className: "BeachOutroCutscene_ImgBG", charId: "131", kind: "image", path: "images/131.png" };
export class BeachOutroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "BeachOutroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class BeachOutroCutscene_ImgMoreGames]"; }
  constructor() { super("BeachOutroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["BeachOutroCutscene_ImgMoreGames"] = { className: "BeachOutroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class BeachOutroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "BeachOutroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class BeachOutroCutscene_ImgMoreGames2]"; }
  constructor() { super("BeachOutroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["BeachOutroCutscene_ImgMoreGames2"] = { className: "BeachOutroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class BeachOutroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "BeachOutroCutscene_ImgTalkers";
  static readonly assetPath = "images/193_BeachOutroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class BeachOutroCutscene_ImgTalkers]"; }
  constructor() { super("BeachOutroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["BeachOutroCutscene_ImgTalkers"] = { className: "BeachOutroCutscene_ImgTalkers", charId: "193", kind: "image", path: "images/193_BeachOutroCutscene_ImgTalkers.png" };
export class Bike_ImgBike extends BitmapAsset {
  static readonly assetId = "Bike_ImgBike";
  static readonly assetPath = "images/278_Bike_ImgBike.png";
  static override toString(): string { return "[class Bike_ImgBike]"; }
  constructor() { super("Bike_ImgBike"); }
}
EMBEDDED_ASSETS["Bike_ImgBike"] = { className: "Bike_ImgBike", charId: "278", kind: "image", path: "images/278_Bike_ImgBike.png" };
export class BikiniBabe_ImgBikiniWalk1 extends BitmapAsset {
  static readonly assetId = "BikiniBabe_ImgBikiniWalk1";
  static readonly assetPath = "images/148_BikiniBabe_ImgBikiniWalk1.png";
  static override toString(): string { return "[class BikiniBabe_ImgBikiniWalk1]"; }
  constructor() { super("BikiniBabe_ImgBikiniWalk1"); }
}
EMBEDDED_ASSETS["BikiniBabe_ImgBikiniWalk1"] = { className: "BikiniBabe_ImgBikiniWalk1", charId: "148", kind: "image", path: "images/148_BikiniBabe_ImgBikiniWalk1.png" };
export class BikiniBabe_ImgBikiniWalk2 extends BitmapAsset {
  static readonly assetId = "BikiniBabe_ImgBikiniWalk2";
  static readonly assetPath = "images/149_BikiniBabe_ImgBikiniWalk2.png";
  static override toString(): string { return "[class BikiniBabe_ImgBikiniWalk2]"; }
  constructor() { super("BikiniBabe_ImgBikiniWalk2"); }
}
EMBEDDED_ASSETS["BikiniBabe_ImgBikiniWalk2"] = { className: "BikiniBabe_ImgBikiniWalk2", charId: "149", kind: "image", path: "images/149_BikiniBabe_ImgBikiniWalk2.png" };
export class BikiniBabe_ImgBikiniWalk3 extends BitmapAsset {
  static readonly assetId = "BikiniBabe_ImgBikiniWalk3";
  static readonly assetPath = "images/146_BikiniBabe_ImgBikiniWalk3.png";
  static override toString(): string { return "[class BikiniBabe_ImgBikiniWalk3]"; }
  constructor() { super("BikiniBabe_ImgBikiniWalk3"); }
}
EMBEDDED_ASSETS["BikiniBabe_ImgBikiniWalk3"] = { className: "BikiniBabe_ImgBikiniWalk3", charId: "146", kind: "image", path: "images/146_BikiniBabe_ImgBikiniWalk3.png" };
export class BikiniBabe_ImgFatsoWalk extends BitmapAsset {
  static readonly assetId = "BikiniBabe_ImgFatsoWalk";
  static readonly assetPath = "images/135_BikiniBabe_ImgFatsoWalk.png";
  static override toString(): string { return "[class BikiniBabe_ImgFatsoWalk]"; }
  constructor() { super("BikiniBabe_ImgFatsoWalk"); }
}
EMBEDDED_ASSETS["BikiniBabe_ImgFatsoWalk"] = { className: "BikiniBabe_ImgFatsoWalk", charId: "135", kind: "image", path: "images/135_BikiniBabe_ImgFatsoWalk.png" };
export class Bird_ImgBird extends BitmapAsset {
  static readonly assetId = "Bird_ImgBird";
  static readonly assetPath = "images/228_Bird_ImgBird.png";
  static override toString(): string { return "[class Bird_ImgBird]"; }
  constructor() { super("Bird_ImgBird"); }
}
EMBEDDED_ASSETS["Bird_ImgBird"] = { className: "Bird_ImgBird", charId: "228", kind: "image", path: "images/228_Bird_ImgBird.png" };
export class Bird_ImgBirdFLy extends BitmapAsset {
  static readonly assetId = "Bird_ImgBirdFLy";
  static readonly assetPath = "images/150_Bird_ImgBirdFLy.png";
  static override toString(): string { return "[class Bird_ImgBirdFLy]"; }
  constructor() { super("Bird_ImgBirdFLy"); }
}
EMBEDDED_ASSETS["Bird_ImgBirdFLy"] = { className: "Bird_ImgBirdFLy", charId: "150", kind: "image", path: "images/150_Bird_ImgBirdFLy.png" };
export class Buff_ImgBuff extends BitmapAsset {
  static readonly assetId = "Buff_ImgBuff";
  static readonly assetPath = "images/260_Buff_ImgBuff.png";
  static override toString(): string { return "[class Buff_ImgBuff]"; }
  constructor() { super("Buff_ImgBuff"); }
}
EMBEDDED_ASSETS["Buff_ImgBuff"] = { className: "Buff_ImgBuff", charId: "260", kind: "image", path: "images/260_Buff_ImgBuff.png" };
export class CarrierBot_ImgCarrierSmoke extends BitmapAsset {
  static readonly assetId = "CarrierBot_ImgCarrierSmoke";
  static readonly assetPath = "images/293_CarrierBot_ImgCarrierSmoke.png";
  static override toString(): string { return "[class CarrierBot_ImgCarrierSmoke]"; }
  constructor() { super("CarrierBot_ImgCarrierSmoke"); }
}
EMBEDDED_ASSETS["CarrierBot_ImgCarrierSmoke"] = { className: "CarrierBot_ImgCarrierSmoke", charId: "293", kind: "image", path: "images/293_CarrierBot_ImgCarrierSmoke.png" };
export class CarrierBot_ImgCarrierWalk extends BitmapAsset {
  static readonly assetId = "CarrierBot_ImgCarrierWalk";
  static readonly assetPath = "images/209_CarrierBot_ImgCarrierWalk.png";
  static override toString(): string { return "[class CarrierBot_ImgCarrierWalk]"; }
  constructor() { super("CarrierBot_ImgCarrierWalk"); }
}
EMBEDDED_ASSETS["CarrierBot_ImgCarrierWalk"] = { className: "CarrierBot_ImgCarrierWalk", charId: "209", kind: "image", path: "images/209_CarrierBot_ImgCarrierWalk.png" };
export class CityIntroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "CityIntroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/103_CityIntroCutscene_CutsceneMusic_CityIntroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class CityIntroCutscene_CutsceneMusic]"; }
  constructor() { super("CityIntroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["CityIntroCutscene_CutsceneMusic"] = { className: "CityIntroCutscene_CutsceneMusic", charId: "103", kind: "sound", path: "sounds/103_CityIntroCutscene_CutsceneMusic_CityIntroCutscene_CutsceneMusic.mp3" };
export class CityIntroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "CityIntroCutscene_ImgBG";
  static readonly assetPath = "images/189.png";
  static override toString(): string { return "[class CityIntroCutscene_ImgBG]"; }
  constructor() { super("CityIntroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["CityIntroCutscene_ImgBG"] = { className: "CityIntroCutscene_ImgBG", charId: "189", kind: "image", path: "images/189.png" };
export class CityIntroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "CityIntroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class CityIntroCutscene_ImgMoreGames]"; }
  constructor() { super("CityIntroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["CityIntroCutscene_ImgMoreGames"] = { className: "CityIntroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class CityIntroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "CityIntroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class CityIntroCutscene_ImgMoreGames2]"; }
  constructor() { super("CityIntroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["CityIntroCutscene_ImgMoreGames2"] = { className: "CityIntroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class CityIntroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "CityIntroCutscene_ImgTalkers";
  static readonly assetPath = "images/198_CityIntroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class CityIntroCutscene_ImgTalkers]"; }
  constructor() { super("CityIntroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["CityIntroCutscene_ImgTalkers"] = { className: "CityIntroCutscene_ImgTalkers", charId: "198", kind: "image", path: "images/198_CityIntroCutscene_ImgTalkers.png" };
export class CityIntroCutsceneTwo_ImgCheckerTile extends BitmapAsset {
  static readonly assetId = "CityIntroCutsceneTwo_ImgCheckerTile";
  static readonly assetPath = "images/210_CityIntroCutsceneTwo_ImgCheckerTile.png";
  static override toString(): string { return "[class CityIntroCutsceneTwo_ImgCheckerTile]"; }
  constructor() { super("CityIntroCutsceneTwo_ImgCheckerTile"); }
}
EMBEDDED_ASSETS["CityIntroCutsceneTwo_ImgCheckerTile"] = { className: "CityIntroCutsceneTwo_ImgCheckerTile", charId: "210", kind: "image", path: "images/210_CityIntroCutsceneTwo_ImgCheckerTile.png" };
export class CityIntroCutsceneTwo_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "CityIntroCutsceneTwo_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class CityIntroCutsceneTwo_ImgMoreGames]"; }
  constructor() { super("CityIntroCutsceneTwo_ImgMoreGames"); }
}
EMBEDDED_ASSETS["CityIntroCutsceneTwo_ImgMoreGames"] = { className: "CityIntroCutsceneTwo_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class CityIntroCutsceneTwo_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "CityIntroCutsceneTwo_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class CityIntroCutsceneTwo_ImgMoreGames2]"; }
  constructor() { super("CityIntroCutsceneTwo_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["CityIntroCutsceneTwo_ImgMoreGames2"] = { className: "CityIntroCutsceneTwo_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class CityIntroCutsceneTwo_ImgWinker extends BitmapAsset {
  static readonly assetId = "CityIntroCutsceneTwo_ImgWinker";
  static readonly assetPath = "images/229_CityIntroCutsceneTwo_ImgWinker.png";
  static override toString(): string { return "[class CityIntroCutsceneTwo_ImgWinker]"; }
  constructor() { super("CityIntroCutsceneTwo_ImgWinker"); }
}
EMBEDDED_ASSETS["CityIntroCutsceneTwo_ImgWinker"] = { className: "CityIntroCutsceneTwo_ImgWinker", charId: "229", kind: "image", path: "images/229_CityIntroCutsceneTwo_ImgWinker.png" };
export class CityIntroCutsceneTwo_SndWink extends SoundAsset {
  static readonly assetId = "CityIntroCutsceneTwo_SndWink";
  static readonly assetPath = "sounds/121_CityIntroCutsceneTwo_SndWink_CityIntroCutsceneTwo_SndWink.mp3";
  static override toString(): string { return "[class CityIntroCutsceneTwo_SndWink]"; }
  constructor() { super("CityIntroCutsceneTwo_SndWink"); }
}
EMBEDDED_ASSETS["CityIntroCutsceneTwo_SndWink"] = { className: "CityIntroCutsceneTwo_SndWink", charId: "121", kind: "sound", path: "sounds/121_CityIntroCutsceneTwo_SndWink_CityIntroCutsceneTwo_SndWink.mp3" };
export class CityOutroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "CityOutroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/100_CityOutroCutscene_CutsceneMusic_CityOutroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class CityOutroCutscene_CutsceneMusic]"; }
  constructor() { super("CityOutroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["CityOutroCutscene_CutsceneMusic"] = { className: "CityOutroCutscene_CutsceneMusic", charId: "100", kind: "sound", path: "sounds/100_CityOutroCutscene_CutsceneMusic_CityOutroCutscene_CutsceneMusic.mp3" };
export class CityOutroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "CityOutroCutscene_ImgBG";
  static readonly assetPath = "images/189.png";
  static override toString(): string { return "[class CityOutroCutscene_ImgBG]"; }
  constructor() { super("CityOutroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["CityOutroCutscene_ImgBG"] = { className: "CityOutroCutscene_ImgBG", charId: "189", kind: "image", path: "images/189.png" };
export class CityOutroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "CityOutroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class CityOutroCutscene_ImgMoreGames]"; }
  constructor() { super("CityOutroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["CityOutroCutscene_ImgMoreGames"] = { className: "CityOutroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class CityOutroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "CityOutroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class CityOutroCutscene_ImgMoreGames2]"; }
  constructor() { super("CityOutroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["CityOutroCutscene_ImgMoreGames2"] = { className: "CityOutroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class CityOutroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "CityOutroCutscene_ImgTalkers";
  static readonly assetPath = "images/133_CityOutroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class CityOutroCutscene_ImgTalkers]"; }
  constructor() { super("CityOutroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["CityOutroCutscene_ImgTalkers"] = { className: "CityOutroCutscene_ImgTalkers", charId: "133", kind: "image", path: "images/133_CityOutroCutscene_ImgTalkers.png" };
export class Confetti_ImgConfetti extends BitmapAsset {
  static readonly assetId = "Confetti_ImgConfetti";
  static readonly assetPath = "images/153_Confetti_ImgConfetti.png";
  static override toString(): string { return "[class Confetti_ImgConfetti]"; }
  constructor() { super("Confetti_ImgConfetti"); }
}
EMBEDDED_ASSETS["Confetti_ImgConfetti"] = { className: "Confetti_ImgConfetti", charId: "153", kind: "image", path: "images/153_Confetti_ImgConfetti.png" };
export class Confetti_ImgConfettiSmall extends BitmapAsset {
  static readonly assetId = "Confetti_ImgConfettiSmall";
  static readonly assetPath = "images/145_Confetti_ImgConfettiSmall.png";
  static override toString(): string { return "[class Confetti_ImgConfettiSmall]"; }
  constructor() { super("Confetti_ImgConfettiSmall"); }
}
EMBEDDED_ASSETS["Confetti_ImgConfettiSmall"] = { className: "Confetti_ImgConfettiSmall", charId: "145", kind: "image", path: "images/145_Confetti_ImgConfettiSmall.png" };
export class Container_ImgContainer extends BitmapAsset {
  static readonly assetId = "Container_ImgContainer";
  static readonly assetPath = "images/248_Container_ImgContainer.png";
  static override toString(): string { return "[class Container_ImgContainer]"; }
  constructor() { super("Container_ImgContainer"); }
}
EMBEDDED_ASSETS["Container_ImgContainer"] = { className: "Container_ImgContainer", charId: "248", kind: "image", path: "images/248_Container_ImgContainer.png" };
export class Cursor_imgGameCursor extends BitmapAsset {
  static readonly assetId = "Cursor_imgGameCursor";
  static readonly assetPath = "images/283_Cursor_imgGameCursor.png";
  static override toString(): string { return "[class Cursor_imgGameCursor]"; }
  constructor() { super("Cursor_imgGameCursor"); }
}
EMBEDDED_ASSETS["Cursor_imgGameCursor"] = { className: "Cursor_imgGameCursor", charId: "283", kind: "image", path: "images/283_Cursor_imgGameCursor.png" };
export class Dildo_ImgDildo extends BitmapAsset {
  static readonly assetId = "Dildo_ImgDildo";
  static readonly assetPath = "images/246_Dildo_ImgDildo.png";
  static override toString(): string { return "[class Dildo_ImgDildo]"; }
  constructor() { super("Dildo_ImgDildo"); }
}
EMBEDDED_ASSETS["Dildo_ImgDildo"] = { className: "Dildo_ImgDildo", charId: "246", kind: "image", path: "images/246_Dildo_ImgDildo.png" };
export class Dildo_ImgDildoRun extends BitmapAsset {
  static readonly assetId = "Dildo_ImgDildoRun";
  static readonly assetPath = "images/156_Dildo_ImgDildoRun.png";
  static override toString(): string { return "[class Dildo_ImgDildoRun]"; }
  constructor() { super("Dildo_ImgDildoRun"); }
}
EMBEDDED_ASSETS["Dildo_ImgDildoRun"] = { className: "Dildo_ImgDildoRun", charId: "156", kind: "image", path: "images/156_Dildo_ImgDildoRun.png" };
export class Dog_ImgDog extends BitmapAsset {
  static readonly assetId = "Dog_ImgDog";
  static readonly assetPath = "images/174_Dog_ImgDog.png";
  static override toString(): string { return "[class Dog_ImgDog]"; }
  constructor() { super("Dog_ImgDog"); }
}
EMBEDDED_ASSETS["Dog_ImgDog"] = { className: "Dog_ImgDog", charId: "174", kind: "image", path: "images/174_Dog_ImgDog.png" };
export class Dog_ImgDogRun extends BitmapAsset {
  static readonly assetId = "Dog_ImgDogRun";
  static readonly assetPath = "images/238_Dog_ImgDogRun.png";
  static override toString(): string { return "[class Dog_ImgDogRun]"; }
  constructor() { super("Dog_ImgDogRun"); }
}
EMBEDDED_ASSETS["Dog_ImgDogRun"] = { className: "Dog_ImgDogRun", charId: "238", kind: "image", path: "images/238_Dog_ImgDogRun.png" };
export class Drunkard_ImgDrunkard extends BitmapAsset {
  static readonly assetId = "Drunkard_ImgDrunkard";
  static readonly assetPath = "images/263_Drunkard_ImgDrunkard.png";
  static override toString(): string { return "[class Drunkard_ImgDrunkard]"; }
  constructor() { super("Drunkard_ImgDrunkard"); }
}
EMBEDDED_ASSETS["Drunkard_ImgDrunkard"] = { className: "Drunkard_ImgDrunkard", charId: "263", kind: "image", path: "images/263_Drunkard_ImgDrunkard.png" };
export class Drunkard_ImgDrunkardThrow extends BitmapAsset {
  static readonly assetId = "Drunkard_ImgDrunkardThrow";
  static readonly assetPath = "images/258_Drunkard_ImgDrunkardThrow.png";
  static override toString(): string { return "[class Drunkard_ImgDrunkardThrow]"; }
  constructor() { super("Drunkard_ImgDrunkardThrow"); }
}
EMBEDDED_ASSETS["Drunkard_ImgDrunkardThrow"] = { className: "Drunkard_ImgDrunkardThrow", charId: "258", kind: "image", path: "images/258_Drunkard_ImgDrunkardThrow.png" };
export class FacilityCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "FacilityCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/93_FacilityCutscene_CutsceneMusic_FacilityCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class FacilityCutscene_CutsceneMusic]"; }
  constructor() { super("FacilityCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["FacilityCutscene_CutsceneMusic"] = { className: "FacilityCutscene_CutsceneMusic", charId: "93", kind: "sound", path: "sounds/93_FacilityCutscene_CutsceneMusic_FacilityCutscene_CutsceneMusic.mp3" };
export class FacilityCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "FacilityCutscene_ImgBG";
  static readonly assetPath = "images/169.png";
  static override toString(): string { return "[class FacilityCutscene_ImgBG]"; }
  constructor() { super("FacilityCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["FacilityCutscene_ImgBG"] = { className: "FacilityCutscene_ImgBG", charId: "169", kind: "image", path: "images/169.png" };
export class FacilityCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "FacilityCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class FacilityCutscene_ImgMoreGames]"; }
  constructor() { super("FacilityCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["FacilityCutscene_ImgMoreGames"] = { className: "FacilityCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class FacilityCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "FacilityCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class FacilityCutscene_ImgMoreGames2]"; }
  constructor() { super("FacilityCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["FacilityCutscene_ImgMoreGames2"] = { className: "FacilityCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class FacilityCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "FacilityCutscene_ImgTalkers";
  static readonly assetPath = "images/266_FacilityCutscene_ImgTalkers.png";
  static override toString(): string { return "[class FacilityCutscene_ImgTalkers]"; }
  constructor() { super("FacilityCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["FacilityCutscene_ImgTalkers"] = { className: "FacilityCutscene_ImgTalkers", charId: "266", kind: "image", path: "images/266_FacilityCutscene_ImgTalkers.png" };
export class FacilityOutroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "FacilityOutroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/99_FacilityOutroCutscene_CutsceneMusic_FacilityOutroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class FacilityOutroCutscene_CutsceneMusic]"; }
  constructor() { super("FacilityOutroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["FacilityOutroCutscene_CutsceneMusic"] = { className: "FacilityOutroCutscene_CutsceneMusic", charId: "99", kind: "sound", path: "sounds/99_FacilityOutroCutscene_CutsceneMusic_FacilityOutroCutscene_CutsceneMusic.mp3" };
export class FacilityOutroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "FacilityOutroCutscene_ImgBG";
  static readonly assetPath = "images/169.png";
  static override toString(): string { return "[class FacilityOutroCutscene_ImgBG]"; }
  constructor() { super("FacilityOutroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["FacilityOutroCutscene_ImgBG"] = { className: "FacilityOutroCutscene_ImgBG", charId: "169", kind: "image", path: "images/169.png" };
export class FacilityOutroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "FacilityOutroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class FacilityOutroCutscene_ImgMoreGames]"; }
  constructor() { super("FacilityOutroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["FacilityOutroCutscene_ImgMoreGames"] = { className: "FacilityOutroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class FacilityOutroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "FacilityOutroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class FacilityOutroCutscene_ImgMoreGames2]"; }
  constructor() { super("FacilityOutroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["FacilityOutroCutscene_ImgMoreGames2"] = { className: "FacilityOutroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class FacilityOutroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "FacilityOutroCutscene_ImgTalkers";
  static readonly assetPath = "images/284_FacilityOutroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class FacilityOutroCutscene_ImgTalkers]"; }
  constructor() { super("FacilityOutroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["FacilityOutroCutscene_ImgTalkers"] = { className: "FacilityOutroCutscene_ImgTalkers", charId: "284", kind: "image", path: "images/284_FacilityOutroCutscene_ImgTalkers.png" };
export class FenceHor_ImgFenceHor extends BitmapAsset {
  static readonly assetId = "FenceHor_ImgFenceHor";
  static readonly assetPath = "images/136_FenceHor_ImgFenceHor.png";
  static override toString(): string { return "[class FenceHor_ImgFenceHor]"; }
  constructor() { super("FenceHor_ImgFenceHor"); }
}
EMBEDDED_ASSETS["FenceHor_ImgFenceHor"] = { className: "FenceHor_ImgFenceHor", charId: "136", kind: "image", path: "images/136_FenceHor_ImgFenceHor.png" };
export class FenceVert_ImgFenceVert extends BitmapAsset {
  static readonly assetId = "FenceVert_ImgFenceVert";
  static readonly assetPath = "images/292_FenceVert_ImgFenceVert.png";
  static override toString(): string { return "[class FenceVert_ImgFenceVert]"; }
  constructor() { super("FenceVert_ImgFenceVert"); }
}
EMBEDDED_ASSETS["FenceVert_ImgFenceVert"] = { className: "FenceVert_ImgFenceVert", charId: "292", kind: "image", path: "images/292_FenceVert_ImgFenceVert.png" };
export class Flame_ImgFlame extends BitmapAsset {
  static readonly assetId = "Flame_ImgFlame";
  static readonly assetPath = "images/188.png";
  static override toString(): string { return "[class Flame_ImgFlame]"; }
  constructor() { super("Flame_ImgFlame"); }
}
EMBEDDED_ASSETS["Flame_ImgFlame"] = { className: "Flame_ImgFlame", charId: "188", kind: "image", path: "images/188.png" };
export class Flower_ImgFlower extends BitmapAsset {
  static readonly assetId = "Flower_ImgFlower";
  static readonly assetPath = "images/270_Flower_ImgFlower.png";
  static override toString(): string { return "[class Flower_ImgFlower]"; }
  constructor() { super("Flower_ImgFlower"); }
}
EMBEDDED_ASSETS["Flower_ImgFlower"] = { className: "Flower_ImgFlower", charId: "270", kind: "image", path: "images/270_Flower_ImgFlower.png" };
export class Flower_ImgManInHole extends BitmapAsset {
  static readonly assetId = "Flower_ImgManInHole";
  static readonly assetPath = "images/197_Flower_ImgManInHole.png";
  static override toString(): string { return "[class Flower_ImgManInHole]"; }
  constructor() { super("Flower_ImgManInHole"); }
}
EMBEDDED_ASSETS["Flower_ImgManInHole"] = { className: "Flower_ImgManInHole", charId: "197", kind: "image", path: "images/197_Flower_ImgManInHole.png" };
export class FlxGame_ImgPoweredBy extends BitmapAsset {
  static readonly assetId = "FlxGame_ImgPoweredBy";
  static readonly assetPath = "images/61_org.flixel.FlxGame_ImgPoweredBy.png";
  static override toString(): string { return "[class FlxGame_ImgPoweredBy]"; }
  constructor() { super("FlxGame_ImgPoweredBy"); }
}
EMBEDDED_ASSETS["FlxGame_ImgPoweredBy"] = { className: "FlxGame_ImgPoweredBy", charId: "61", kind: "image", path: "images/61_org.flixel.FlxGame_ImgPoweredBy.png" };
export class FlxGame_junk extends FontAsset {
  static readonly assetId = "FlxGame_junk";
  static readonly assetPath = "fonts/44_org.flixel.FlxGame_junk_system.ttf";
  static override toString(): string { return "[class FlxGame_junk]"; }
  constructor() { super("FlxGame_junk"); }
}
EMBEDDED_ASSETS["FlxGame_junk"] = { className: "FlxGame_junk", charId: "44", kind: "font", path: "fonts/44_org.flixel.FlxGame_junk_system.ttf" };
export class FlxGame_SndBeep extends SoundAsset {
  static readonly assetId = "FlxGame_SndBeep";
  static readonly assetPath = "sounds/40_org.flixel.FlxGame_SndBeep_org.flixel.FlxGame_SndBeep.mp3";
  static override toString(): string { return "[class FlxGame_SndBeep]"; }
  constructor() { super("FlxGame_SndBeep"); }
}
EMBEDDED_ASSETS["FlxGame_SndBeep"] = { className: "FlxGame_SndBeep", charId: "40", kind: "sound", path: "sounds/40_org.flixel.FlxGame_SndBeep_org.flixel.FlxGame_SndBeep.mp3" };
export class FlxGame_SndFlixel extends SoundAsset {
  static readonly assetId = "FlxGame_SndFlixel";
  static readonly assetPath = "sounds/39_org.flixel.FlxGame_SndFlixel_org.flixel.FlxGame_SndFlixel.mp3";
  static override toString(): string { return "[class FlxGame_SndFlixel]"; }
  constructor() { super("FlxGame_SndFlixel"); }
}
EMBEDDED_ASSETS["FlxGame_SndFlixel"] = { className: "FlxGame_SndFlixel", charId: "39", kind: "sound", path: "sounds/39_org.flixel.FlxGame_SndFlixel_org.flixel.FlxGame_SndFlixel.mp3" };
export class FlxMouse_ImgDefaultCursor extends BitmapAsset {
  static readonly assetId = "FlxMouse_ImgDefaultCursor";
  static readonly assetPath = "images/49_org.flixel.data.FlxMouse_ImgDefaultCursor.png";
  static override toString(): string { return "[class FlxMouse_ImgDefaultCursor]"; }
  constructor() { super("FlxMouse_ImgDefaultCursor"); }
}
EMBEDDED_ASSETS["FlxMouse_ImgDefaultCursor"] = { className: "FlxMouse_ImgDefaultCursor", charId: "49", kind: "image", path: "images/49_org.flixel.data.FlxMouse_ImgDefaultCursor.png" };
export class FlxPanel_ImgClose extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgClose";
  static readonly assetPath = "images/41_org.flixel.data.FlxPanel_ImgClose.png";
  static override toString(): string { return "[class FlxPanel_ImgClose]"; }
  constructor() { super("FlxPanel_ImgClose"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgClose"] = { className: "FlxPanel_ImgClose", charId: "41", kind: "image", path: "images/41_org.flixel.data.FlxPanel_ImgClose.png" };
export class FlxPanel_ImgDelicious extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgDelicious";
  static readonly assetPath = "images/48_org.flixel.data.FlxPanel_ImgDelicious.png";
  static override toString(): string { return "[class FlxPanel_ImgDelicious]"; }
  constructor() { super("FlxPanel_ImgDelicious"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgDelicious"] = { className: "FlxPanel_ImgDelicious", charId: "48", kind: "image", path: "images/48_org.flixel.data.FlxPanel_ImgDelicious.png" };
export class FlxPanel_ImgDigg extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgDigg";
  static readonly assetPath = "images/59_org.flixel.data.FlxPanel_ImgDigg.png";
  static override toString(): string { return "[class FlxPanel_ImgDigg]"; }
  constructor() { super("FlxPanel_ImgDigg"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgDigg"] = { className: "FlxPanel_ImgDigg", charId: "59", kind: "image", path: "images/59_org.flixel.data.FlxPanel_ImgDigg.png" };
export class FlxPanel_ImgDonate extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgDonate";
  static readonly assetPath = "images/54_org.flixel.data.FlxPanel_ImgDonate.png";
  static override toString(): string { return "[class FlxPanel_ImgDonate]"; }
  constructor() { super("FlxPanel_ImgDonate"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgDonate"] = { className: "FlxPanel_ImgDonate", charId: "54", kind: "image", path: "images/54_org.flixel.data.FlxPanel_ImgDonate.png" };
export class FlxPanel_ImgReddit extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgReddit";
  static readonly assetPath = "images/47_org.flixel.data.FlxPanel_ImgReddit.png";
  static override toString(): string { return "[class FlxPanel_ImgReddit]"; }
  constructor() { super("FlxPanel_ImgReddit"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgReddit"] = { className: "FlxPanel_ImgReddit", charId: "47", kind: "image", path: "images/47_org.flixel.data.FlxPanel_ImgReddit.png" };
export class FlxPanel_ImgStumble extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgStumble";
  static readonly assetPath = "images/51_org.flixel.data.FlxPanel_ImgStumble.png";
  static override toString(): string { return "[class FlxPanel_ImgStumble]"; }
  constructor() { super("FlxPanel_ImgStumble"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgStumble"] = { className: "FlxPanel_ImgStumble", charId: "51", kind: "image", path: "images/51_org.flixel.data.FlxPanel_ImgStumble.png" };
export class FlxPanel_ImgTwitter extends BitmapAsset {
  static readonly assetId = "FlxPanel_ImgTwitter";
  static readonly assetPath = "images/56_org.flixel.data.FlxPanel_ImgTwitter.png";
  static override toString(): string { return "[class FlxPanel_ImgTwitter]"; }
  constructor() { super("FlxPanel_ImgTwitter"); }
}
EMBEDDED_ASSETS["FlxPanel_ImgTwitter"] = { className: "FlxPanel_ImgTwitter", charId: "56", kind: "image", path: "images/56_org.flixel.data.FlxPanel_ImgTwitter.png" };
export class FlxPause_ImgKey0 extends BitmapAsset {
  static readonly assetId = "FlxPause_ImgKey0";
  static readonly assetPath = "images/50_org.flixel.data.FlxPause_ImgKey0.png";
  static override toString(): string { return "[class FlxPause_ImgKey0]"; }
  constructor() { super("FlxPause_ImgKey0"); }
}
EMBEDDED_ASSETS["FlxPause_ImgKey0"] = { className: "FlxPause_ImgKey0", charId: "50", kind: "image", path: "images/50_org.flixel.data.FlxPause_ImgKey0.png" };
export class FlxPause_ImgKeyMinus extends BitmapAsset {
  static readonly assetId = "FlxPause_ImgKeyMinus";
  static readonly assetPath = "images/42_org.flixel.data.FlxPause_ImgKeyMinus.png";
  static override toString(): string { return "[class FlxPause_ImgKeyMinus]"; }
  constructor() { super("FlxPause_ImgKeyMinus"); }
}
EMBEDDED_ASSETS["FlxPause_ImgKeyMinus"] = { className: "FlxPause_ImgKeyMinus", charId: "42", kind: "image", path: "images/42_org.flixel.data.FlxPause_ImgKeyMinus.png" };
export class FlxPause_ImgKeyP extends BitmapAsset {
  static readonly assetId = "FlxPause_ImgKeyP";
  static readonly assetPath = "images/43_org.flixel.data.FlxPause_ImgKeyP.png";
  static override toString(): string { return "[class FlxPause_ImgKeyP]"; }
  constructor() { super("FlxPause_ImgKeyP"); }
}
EMBEDDED_ASSETS["FlxPause_ImgKeyP"] = { className: "FlxPause_ImgKeyP", charId: "43", kind: "image", path: "images/43_org.flixel.data.FlxPause_ImgKeyP.png" };
export class FlxPause_ImgKeyPlus extends BitmapAsset {
  static readonly assetId = "FlxPause_ImgKeyPlus";
  static readonly assetPath = "images/53_org.flixel.data.FlxPause_ImgKeyPlus.png";
  static override toString(): string { return "[class FlxPause_ImgKeyPlus]"; }
  constructor() { super("FlxPause_ImgKeyPlus"); }
}
EMBEDDED_ASSETS["FlxPause_ImgKeyPlus"] = { className: "FlxPause_ImgKeyPlus", charId: "53", kind: "image", path: "images/53_org.flixel.data.FlxPause_ImgKeyPlus.png" };
export class FlxTilemap_ImgAuto extends BitmapAsset {
  static readonly assetId = "FlxTilemap_ImgAuto";
  static readonly assetPath = "images/257_org.flixel.FlxTilemap_ImgAuto.png";
  static override toString(): string { return "[class FlxTilemap_ImgAuto]"; }
  constructor() { super("FlxTilemap_ImgAuto"); }
}
EMBEDDED_ASSETS["FlxTilemap_ImgAuto"] = { className: "FlxTilemap_ImgAuto", charId: "257", kind: "image", path: "images/257_org.flixel.FlxTilemap_ImgAuto.png" };
export class FlxTilemap_ImgAutoAlt extends BitmapAsset {
  static readonly assetId = "FlxTilemap_ImgAutoAlt";
  static readonly assetPath = "images/204_org.flixel.FlxTilemap_ImgAutoAlt.png";
  static override toString(): string { return "[class FlxTilemap_ImgAutoAlt]"; }
  constructor() { super("FlxTilemap_ImgAutoAlt"); }
}
EMBEDDED_ASSETS["FlxTilemap_ImgAutoAlt"] = { className: "FlxTilemap_ImgAutoAlt", charId: "204", kind: "image", path: "images/204_org.flixel.FlxTilemap_ImgAutoAlt.png" };
export class ForestIntroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "ForestIntroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/94_ForestIntroCutscene_CutsceneMusic_ForestIntroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class ForestIntroCutscene_CutsceneMusic]"; }
  constructor() { super("ForestIntroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["ForestIntroCutscene_CutsceneMusic"] = { className: "ForestIntroCutscene_CutsceneMusic", charId: "94", kind: "sound", path: "sounds/94_ForestIntroCutscene_CutsceneMusic_ForestIntroCutscene_CutsceneMusic.mp3" };
export class ForestIntroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "ForestIntroCutscene_ImgBG";
  static readonly assetPath = "images/182.png";
  static override toString(): string { return "[class ForestIntroCutscene_ImgBG]"; }
  constructor() { super("ForestIntroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["ForestIntroCutscene_ImgBG"] = { className: "ForestIntroCutscene_ImgBG", charId: "182", kind: "image", path: "images/182.png" };
export class ForestIntroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "ForestIntroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class ForestIntroCutscene_ImgMoreGames]"; }
  constructor() { super("ForestIntroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["ForestIntroCutscene_ImgMoreGames"] = { className: "ForestIntroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class ForestIntroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "ForestIntroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class ForestIntroCutscene_ImgMoreGames2]"; }
  constructor() { super("ForestIntroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["ForestIntroCutscene_ImgMoreGames2"] = { className: "ForestIntroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class ForestIntroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "ForestIntroCutscene_ImgTalkers";
  static readonly assetPath = "images/251_ForestIntroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class ForestIntroCutscene_ImgTalkers]"; }
  constructor() { super("ForestIntroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["ForestIntroCutscene_ImgTalkers"] = { className: "ForestIntroCutscene_ImgTalkers", charId: "251", kind: "image", path: "images/251_ForestIntroCutscene_ImgTalkers.png" };
export class ForestOutroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "ForestOutroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/98_ForestOutroCutscene_CutsceneMusic_ForestOutroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class ForestOutroCutscene_CutsceneMusic]"; }
  constructor() { super("ForestOutroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["ForestOutroCutscene_CutsceneMusic"] = { className: "ForestOutroCutscene_CutsceneMusic", charId: "98", kind: "sound", path: "sounds/98_ForestOutroCutscene_CutsceneMusic_ForestOutroCutscene_CutsceneMusic.mp3" };
export class ForestOutroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "ForestOutroCutscene_ImgBG";
  static readonly assetPath = "images/182.png";
  static override toString(): string { return "[class ForestOutroCutscene_ImgBG]"; }
  constructor() { super("ForestOutroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["ForestOutroCutscene_ImgBG"] = { className: "ForestOutroCutscene_ImgBG", charId: "182", kind: "image", path: "images/182.png" };
export class ForestOutroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "ForestOutroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class ForestOutroCutscene_ImgMoreGames]"; }
  constructor() { super("ForestOutroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["ForestOutroCutscene_ImgMoreGames"] = { className: "ForestOutroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class ForestOutroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "ForestOutroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class ForestOutroCutscene_ImgMoreGames2]"; }
  constructor() { super("ForestOutroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["ForestOutroCutscene_ImgMoreGames2"] = { className: "ForestOutroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class ForestOutroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "ForestOutroCutscene_ImgTalkers";
  static readonly assetPath = "images/224_ForestOutroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class ForestOutroCutscene_ImgTalkers]"; }
  constructor() { super("ForestOutroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["ForestOutroCutscene_ImgTalkers"] = { className: "ForestOutroCutscene_ImgTalkers", charId: "224", kind: "image", path: "images/224_ForestOutroCutscene_ImgTalkers.png" };
export class Gate_ImgGate extends BitmapAsset {
  static readonly assetId = "Gate_ImgGate";
  static readonly assetPath = "images/185_Gate_ImgGate.png";
  static override toString(): string { return "[class Gate_ImgGate]"; }
  constructor() { super("Gate_ImgGate"); }
}
EMBEDDED_ASSETS["Gate_ImgGate"] = { className: "Gate_ImgGate", charId: "185", kind: "image", path: "images/185_Gate_ImgGate.png" };
export class Goal_ImgDiagonalGoal extends BitmapAsset {
  static readonly assetId = "Goal_ImgDiagonalGoal";
  static readonly assetPath = "images/267_Goal_ImgDiagonalGoal.png";
  static override toString(): string { return "[class Goal_ImgDiagonalGoal]"; }
  constructor() { super("Goal_ImgDiagonalGoal"); }
}
EMBEDDED_ASSETS["Goal_ImgDiagonalGoal"] = { className: "Goal_ImgDiagonalGoal", charId: "267", kind: "image", path: "images/267_Goal_ImgDiagonalGoal.png" };
export class Goal_ImgGoal extends BitmapAsset {
  static readonly assetId = "Goal_ImgGoal";
  static readonly assetPath = "images/264_Goal_ImgGoal.png";
  static override toString(): string { return "[class Goal_ImgGoal]"; }
  constructor() { super("Goal_ImgGoal"); }
}
EMBEDDED_ASSETS["Goal_ImgGoal"] = { className: "Goal_ImgGoal", charId: "264", kind: "image", path: "images/264_Goal_ImgGoal.png" };
export class Hatman_ImgHatman extends BitmapAsset {
  static readonly assetId = "Hatman_ImgHatman";
  static readonly assetPath = "images/184_Hatman_ImgHatman.png";
  static override toString(): string { return "[class Hatman_ImgHatman]"; }
  constructor() { super("Hatman_ImgHatman"); }
}
EMBEDDED_ASSETS["Hatman_ImgHatman"] = { className: "Hatman_ImgHatman", charId: "184", kind: "image", path: "images/184_Hatman_ImgHatman.png" };
export class Hatman_ImgHatmanAngry extends BitmapAsset {
  static readonly assetId = "Hatman_ImgHatmanAngry";
  static readonly assetPath = "images/208_Hatman_ImgHatmanAngry.png";
  static override toString(): string { return "[class Hatman_ImgHatmanAngry]"; }
  constructor() { super("Hatman_ImgHatmanAngry"); }
}
EMBEDDED_ASSETS["Hatman_ImgHatmanAngry"] = { className: "Hatman_ImgHatmanAngry", charId: "208", kind: "image", path: "images/208_Hatman_ImgHatmanAngry.png" };
export class Hatman_ImgHatmanFall extends BitmapAsset {
  static readonly assetId = "Hatman_ImgHatmanFall";
  static readonly assetPath = "images/259_Hatman_ImgHatmanFall.png";
  static override toString(): string { return "[class Hatman_ImgHatmanFall]"; }
  constructor() { super("Hatman_ImgHatmanFall"); }
}
EMBEDDED_ASSETS["Hatman_ImgHatmanFall"] = { className: "Hatman_ImgHatmanFall", charId: "259", kind: "image", path: "images/259_Hatman_ImgHatmanFall.png" };
export class Hobo_ImgHobo extends BitmapAsset {
  static readonly assetId = "Hobo_ImgHobo";
  static readonly assetPath = "images/190_Hobo_ImgHobo.png";
  static override toString(): string { return "[class Hobo_ImgHobo]"; }
  constructor() { super("Hobo_ImgHobo"); }
}
EMBEDDED_ASSETS["Hobo_ImgHobo"] = { className: "Hobo_ImgHobo", charId: "190", kind: "image", path: "images/190_Hobo_ImgHobo.png" };
export class Hobo_ImgHoboVomit extends BitmapAsset {
  static readonly assetId = "Hobo_ImgHoboVomit";
  static readonly assetPath = "images/176_Hobo_ImgHoboVomit.png";
  static override toString(): string { return "[class Hobo_ImgHoboVomit]"; }
  constructor() { super("Hobo_ImgHoboVomit"); }
}
EMBEDDED_ASSETS["Hobo_ImgHoboVomit"] = { className: "Hobo_ImgHoboVomit", charId: "176", kind: "image", path: "images/176_Hobo_ImgHoboVomit.png" };
export class House_ImgHouse extends BitmapAsset {
  static readonly assetId = "House_ImgHouse";
  static readonly assetPath = "images/207_House_ImgHouse.png";
  static override toString(): string { return "[class House_ImgHouse]"; }
  constructor() { super("House_ImgHouse"); }
}
EMBEDDED_ASSETS["House_ImgHouse"] = { className: "House_ImgHouse", charId: "207", kind: "image", path: "images/207_House_ImgHouse.png" };
export class Inventory_ImgFart extends BitmapAsset {
  static readonly assetId = "Inventory_ImgFart";
  static readonly assetPath = "images/206_Inventory_ImgFart.png";
  static override toString(): string { return "[class Inventory_ImgFart]"; }
  constructor() { super("Inventory_ImgFart"); }
}
EMBEDDED_ASSETS["Inventory_ImgFart"] = { className: "Inventory_ImgFart", charId: "206", kind: "image", path: "images/206_Inventory_ImgFart.png" };
export class InventoryPip_ImgInventory extends BitmapAsset {
  static readonly assetId = "InventoryPip_ImgInventory";
  static readonly assetPath = "images/213.png";
  static override toString(): string { return "[class InventoryPip_ImgInventory]"; }
  constructor() { super("InventoryPip_ImgInventory"); }
}
EMBEDDED_ASSETS["InventoryPip_ImgInventory"] = { className: "InventoryPip_ImgInventory", charId: "213", kind: "image", path: "images/213.png" };
export class JunkyardCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "JunkyardCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/104_JunkyardCutscene_CutsceneMusic_JunkyardCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class JunkyardCutscene_CutsceneMusic]"; }
  constructor() { super("JunkyardCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["JunkyardCutscene_CutsceneMusic"] = { className: "JunkyardCutscene_CutsceneMusic", charId: "104", kind: "sound", path: "sounds/104_JunkyardCutscene_CutsceneMusic_JunkyardCutscene_CutsceneMusic.mp3" };
export class JunkyardCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "JunkyardCutscene_ImgBG";
  static readonly assetPath = "images/134.png";
  static override toString(): string { return "[class JunkyardCutscene_ImgBG]"; }
  constructor() { super("JunkyardCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["JunkyardCutscene_ImgBG"] = { className: "JunkyardCutscene_ImgBG", charId: "134", kind: "image", path: "images/134.png" };
export class JunkyardCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "JunkyardCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class JunkyardCutscene_ImgMoreGames]"; }
  constructor() { super("JunkyardCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["JunkyardCutscene_ImgMoreGames"] = { className: "JunkyardCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class JunkyardCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "JunkyardCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class JunkyardCutscene_ImgMoreGames2]"; }
  constructor() { super("JunkyardCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["JunkyardCutscene_ImgMoreGames2"] = { className: "JunkyardCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class JunkyardCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "JunkyardCutscene_ImgTalkers";
  static readonly assetPath = "images/195_JunkyardCutscene_ImgTalkers.png";
  static override toString(): string { return "[class JunkyardCutscene_ImgTalkers]"; }
  constructor() { super("JunkyardCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["JunkyardCutscene_ImgTalkers"] = { className: "JunkyardCutscene_ImgTalkers", charId: "195", kind: "image", path: "images/195_JunkyardCutscene_ImgTalkers.png" };
export class JunkyardIntroCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "JunkyardIntroCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/101_JunkyardIntroCutscene_CutsceneMusic_JunkyardIntroCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class JunkyardIntroCutscene_CutsceneMusic]"; }
  constructor() { super("JunkyardIntroCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["JunkyardIntroCutscene_CutsceneMusic"] = { className: "JunkyardIntroCutscene_CutsceneMusic", charId: "101", kind: "sound", path: "sounds/101_JunkyardIntroCutscene_CutsceneMusic_JunkyardIntroCutscene_CutsceneMusic.mp3" };
export class JunkyardIntroCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "JunkyardIntroCutscene_ImgBG";
  static readonly assetPath = "images/134.png";
  static override toString(): string { return "[class JunkyardIntroCutscene_ImgBG]"; }
  constructor() { super("JunkyardIntroCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["JunkyardIntroCutscene_ImgBG"] = { className: "JunkyardIntroCutscene_ImgBG", charId: "134", kind: "image", path: "images/134.png" };
export class JunkyardIntroCutscene_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "JunkyardIntroCutscene_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class JunkyardIntroCutscene_ImgMoreGames]"; }
  constructor() { super("JunkyardIntroCutscene_ImgMoreGames"); }
}
EMBEDDED_ASSETS["JunkyardIntroCutscene_ImgMoreGames"] = { className: "JunkyardIntroCutscene_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class JunkyardIntroCutscene_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "JunkyardIntroCutscene_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class JunkyardIntroCutscene_ImgMoreGames2]"; }
  constructor() { super("JunkyardIntroCutscene_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["JunkyardIntroCutscene_ImgMoreGames2"] = { className: "JunkyardIntroCutscene_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class JunkyardIntroCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "JunkyardIntroCutscene_ImgTalkers";
  static readonly assetPath = "images/300_JunkyardIntroCutscene_ImgTalkers.png";
  static override toString(): string { return "[class JunkyardIntroCutscene_ImgTalkers]"; }
  constructor() { super("JunkyardIntroCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["JunkyardIntroCutscene_ImgTalkers"] = { className: "JunkyardIntroCutscene_ImgTalkers", charId: "300", kind: "image", path: "images/300_JunkyardIntroCutscene_ImgTalkers.png" };
export class LevelLoader_BeachMap16 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_BeachMap16";
  static readonly assetPath = "binaryData/276_LevelLoader_BeachMap16.bin";
  static override toString(): string { return "[class LevelLoader_BeachMap16]"; }
  constructor() { super("LevelLoader_BeachMap16"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachMap16"] = { className: "LevelLoader_BeachMap16", charId: "276", kind: "binary", path: "binaryData/276_LevelLoader_BeachMap16.bin" };
export class LevelLoader_BeachMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_BeachMap32";
  static readonly assetPath = "binaryData/301_LevelLoader_BeachMap32.bin";
  static override toString(): string { return "[class LevelLoader_BeachMap32]"; }
  constructor() { super("LevelLoader_BeachMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachMap32"] = { className: "LevelLoader_BeachMap32", charId: "301", kind: "binary", path: "binaryData/301_LevelLoader_BeachMap32.bin" };
export class LevelLoader_BeachMap64 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_BeachMap64";
  static readonly assetPath = "binaryData/138_LevelLoader_BeachMap64.bin";
  static override toString(): string { return "[class LevelLoader_BeachMap64]"; }
  constructor() { super("LevelLoader_BeachMap64"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachMap64"] = { className: "LevelLoader_BeachMap64", charId: "138", kind: "binary", path: "binaryData/138_LevelLoader_BeachMap64.bin" };
export class LevelLoader_BeachObjectMap extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_BeachObjectMap";
  static readonly assetPath = "binaryData/217_LevelLoader_BeachObjectMap.bin";
  static override toString(): string { return "[class LevelLoader_BeachObjectMap]"; }
  constructor() { super("LevelLoader_BeachObjectMap"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachObjectMap"] = { className: "LevelLoader_BeachObjectMap", charId: "217", kind: "binary", path: "binaryData/217_LevelLoader_BeachObjectMap.bin" };
export class LevelLoader_BeachTiles16 extends BitmapAsset {
  static readonly assetId = "LevelLoader_BeachTiles16";
  static readonly assetPath = "images/265_LevelLoader_BeachTiles16.png";
  static override toString(): string { return "[class LevelLoader_BeachTiles16]"; }
  constructor() { super("LevelLoader_BeachTiles16"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachTiles16"] = { className: "LevelLoader_BeachTiles16", charId: "265", kind: "image", path: "images/265_LevelLoader_BeachTiles16.png" };
export class LevelLoader_BeachTiles32 extends BitmapAsset {
  static readonly assetId = "LevelLoader_BeachTiles32";
  static readonly assetPath = "images/247_LevelLoader_BeachTiles32.png";
  static override toString(): string { return "[class LevelLoader_BeachTiles32]"; }
  constructor() { super("LevelLoader_BeachTiles32"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachTiles32"] = { className: "LevelLoader_BeachTiles32", charId: "247", kind: "image", path: "images/247_LevelLoader_BeachTiles32.png" };
export class LevelLoader_BeachTiles64 extends BitmapAsset {
  static readonly assetId = "LevelLoader_BeachTiles64";
  static readonly assetPath = "images/237_LevelLoader_BeachTiles64.png";
  static override toString(): string { return "[class LevelLoader_BeachTiles64]"; }
  constructor() { super("LevelLoader_BeachTiles64"); }
}
EMBEDDED_ASSETS["LevelLoader_BeachTiles64"] = { className: "LevelLoader_BeachTiles64", charId: "237", kind: "image", path: "images/237_LevelLoader_BeachTiles64.png" };
export class LevelLoader_CityMap16 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_CityMap16";
  static readonly assetPath = "binaryData/183.bin";
  static override toString(): string { return "[class LevelLoader_CityMap16]"; }
  constructor() { super("LevelLoader_CityMap16"); }
}
EMBEDDED_ASSETS["LevelLoader_CityMap16"] = { className: "LevelLoader_CityMap16", charId: "183", kind: "binary", path: "binaryData/183.bin" };
export class LevelLoader_CityMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_CityMap32";
  static readonly assetPath = "binaryData/142.bin";
  static override toString(): string { return "[class LevelLoader_CityMap32]"; }
  constructor() { super("LevelLoader_CityMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_CityMap32"] = { className: "LevelLoader_CityMap32", charId: "142", kind: "binary", path: "binaryData/142.bin" };
export class LevelLoader_CityObjectMap extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_CityObjectMap";
  static readonly assetPath = "binaryData/236_LevelLoader_CityObjectMap.bin";
  static override toString(): string { return "[class LevelLoader_CityObjectMap]"; }
  constructor() { super("LevelLoader_CityObjectMap"); }
}
EMBEDDED_ASSETS["LevelLoader_CityObjectMap"] = { className: "LevelLoader_CityObjectMap", charId: "236", kind: "binary", path: "binaryData/236_LevelLoader_CityObjectMap.bin" };
export class LevelLoader_CityTiles16 extends BitmapAsset {
  static readonly assetId = "LevelLoader_CityTiles16";
  static readonly assetPath = "images/222.png";
  static override toString(): string { return "[class LevelLoader_CityTiles16]"; }
  constructor() { super("LevelLoader_CityTiles16"); }
}
EMBEDDED_ASSETS["LevelLoader_CityTiles16"] = { className: "LevelLoader_CityTiles16", charId: "222", kind: "image", path: "images/222.png" };
export class LevelLoader_CityTiles32 extends BitmapAsset {
  static readonly assetId = "LevelLoader_CityTiles32";
  static readonly assetPath = "images/201.png";
  static override toString(): string { return "[class LevelLoader_CityTiles32]"; }
  constructor() { super("LevelLoader_CityTiles32"); }
}
EMBEDDED_ASSETS["LevelLoader_CityTiles32"] = { className: "LevelLoader_CityTiles32", charId: "201", kind: "image", path: "images/201.png" };
export class LevelLoader_FacilityMap16 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityMap16";
  static readonly assetPath = "binaryData/274_LevelLoader_FacilityMap16.bin";
  static override toString(): string { return "[class LevelLoader_FacilityMap16]"; }
  constructor() { super("LevelLoader_FacilityMap16"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityMap16"] = { className: "LevelLoader_FacilityMap16", charId: "274", kind: "binary", path: "binaryData/274_LevelLoader_FacilityMap16.bin" };
export class LevelLoader_FacilityMap16_top extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityMap16_top";
  static readonly assetPath = "binaryData/127_LevelLoader_FacilityMap16_top.bin";
  static override toString(): string { return "[class LevelLoader_FacilityMap16_top]"; }
  constructor() { super("LevelLoader_FacilityMap16_top"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityMap16_top"] = { className: "LevelLoader_FacilityMap16_top", charId: "127", kind: "binary", path: "binaryData/127_LevelLoader_FacilityMap16_top.bin" };
export class LevelLoader_FacilityMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityMap32";
  static readonly assetPath = "binaryData/164_LevelLoader_FacilityMap32.bin";
  static override toString(): string { return "[class LevelLoader_FacilityMap32]"; }
  constructor() { super("LevelLoader_FacilityMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityMap32"] = { className: "LevelLoader_FacilityMap32", charId: "164", kind: "binary", path: "binaryData/164_LevelLoader_FacilityMap32.bin" };
export class LevelLoader_FacilityMap64 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityMap64";
  static readonly assetPath = "binaryData/151_LevelLoader_FacilityMap64.bin";
  static override toString(): string { return "[class LevelLoader_FacilityMap64]"; }
  constructor() { super("LevelLoader_FacilityMap64"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityMap64"] = { className: "LevelLoader_FacilityMap64", charId: "151", kind: "binary", path: "binaryData/151_LevelLoader_FacilityMap64.bin" };
export class LevelLoader_FacilityObjectMap extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityObjectMap";
  static readonly assetPath = "binaryData/298_LevelLoader_FacilityObjectMap.bin";
  static override toString(): string { return "[class LevelLoader_FacilityObjectMap]"; }
  constructor() { super("LevelLoader_FacilityObjectMap"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityObjectMap"] = { className: "LevelLoader_FacilityObjectMap", charId: "298", kind: "binary", path: "binaryData/298_LevelLoader_FacilityObjectMap.bin" };
export class LevelLoader_FacilityTiles16 extends BitmapAsset {
  static readonly assetId = "LevelLoader_FacilityTiles16";
  static readonly assetPath = "images/160_LevelLoader_FacilityTiles16.png";
  static override toString(): string { return "[class LevelLoader_FacilityTiles16]"; }
  constructor() { super("LevelLoader_FacilityTiles16"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityTiles16"] = { className: "LevelLoader_FacilityTiles16", charId: "160", kind: "image", path: "images/160_LevelLoader_FacilityTiles16.png" };
export class LevelLoader_FacilityTiles32 extends BitmapAsset {
  static readonly assetId = "LevelLoader_FacilityTiles32";
  static readonly assetPath = "images/186_LevelLoader_FacilityTiles32.png";
  static override toString(): string { return "[class LevelLoader_FacilityTiles32]"; }
  constructor() { super("LevelLoader_FacilityTiles32"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityTiles32"] = { className: "LevelLoader_FacilityTiles32", charId: "186", kind: "image", path: "images/186_LevelLoader_FacilityTiles32.png" };
export class LevelLoader_FacilityTiles64 extends BitmapAsset {
  static readonly assetId = "LevelLoader_FacilityTiles64";
  static readonly assetPath = "images/239_LevelLoader_FacilityTiles64.png";
  static override toString(): string { return "[class LevelLoader_FacilityTiles64]"; }
  constructor() { super("LevelLoader_FacilityTiles64"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityTiles64"] = { className: "LevelLoader_FacilityTiles64", charId: "239", kind: "image", path: "images/239_LevelLoader_FacilityTiles64.png" };
export class LevelLoader_FacilityTopMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_FacilityTopMap32";
  static readonly assetPath = "binaryData/215_LevelLoader_FacilityTopMap32.bin";
  static override toString(): string { return "[class LevelLoader_FacilityTopMap32]"; }
  constructor() { super("LevelLoader_FacilityTopMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_FacilityTopMap32"] = { className: "LevelLoader_FacilityTopMap32", charId: "215", kind: "binary", path: "binaryData/215_LevelLoader_FacilityTopMap32.bin" };
export class LevelLoader_ForestMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestMap32";
  static readonly assetPath = "binaryData/271_LevelLoader_ForestMap32.bin";
  static override toString(): string { return "[class LevelLoader_ForestMap32]"; }
  constructor() { super("LevelLoader_ForestMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestMap32"] = { className: "LevelLoader_ForestMap32", charId: "271", kind: "binary", path: "binaryData/271_LevelLoader_ForestMap32.bin" };
export class LevelLoader_ForestMap64_1 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestMap64_1";
  static readonly assetPath = "binaryData/254_LevelLoader_ForestMap64_1.bin";
  static override toString(): string { return "[class LevelLoader_ForestMap64_1]"; }
  constructor() { super("LevelLoader_ForestMap64_1"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestMap64_1"] = { className: "LevelLoader_ForestMap64_1", charId: "254", kind: "binary", path: "binaryData/254_LevelLoader_ForestMap64_1.bin" };
export class LevelLoader_ForestMap64_1_top extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestMap64_1_top";
  static readonly assetPath = "binaryData/172_LevelLoader_ForestMap64_1_top.bin";
  static override toString(): string { return "[class LevelLoader_ForestMap64_1_top]"; }
  constructor() { super("LevelLoader_ForestMap64_1_top"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestMap64_1_top"] = { className: "LevelLoader_ForestMap64_1_top", charId: "172", kind: "binary", path: "binaryData/172_LevelLoader_ForestMap64_1_top.bin" };
export class LevelLoader_ForestMap64_2 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestMap64_2";
  static readonly assetPath = "binaryData/261_LevelLoader_ForestMap64_2.bin";
  static override toString(): string { return "[class LevelLoader_ForestMap64_2]"; }
  constructor() { super("LevelLoader_ForestMap64_2"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestMap64_2"] = { className: "LevelLoader_ForestMap64_2", charId: "261", kind: "binary", path: "binaryData/261_LevelLoader_ForestMap64_2.bin" };
export class LevelLoader_ForestMap64_2_top extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestMap64_2_top";
  static readonly assetPath = "binaryData/279_LevelLoader_ForestMap64_2_top.bin";
  static override toString(): string { return "[class LevelLoader_ForestMap64_2_top]"; }
  constructor() { super("LevelLoader_ForestMap64_2_top"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestMap64_2_top"] = { className: "LevelLoader_ForestMap64_2_top", charId: "279", kind: "binary", path: "binaryData/279_LevelLoader_ForestMap64_2_top.bin" };
export class LevelLoader_ForestObjectMap extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_ForestObjectMap";
  static readonly assetPath = "binaryData/162_LevelLoader_ForestObjectMap.bin";
  static override toString(): string { return "[class LevelLoader_ForestObjectMap]"; }
  constructor() { super("LevelLoader_ForestObjectMap"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestObjectMap"] = { className: "LevelLoader_ForestObjectMap", charId: "162", kind: "binary", path: "binaryData/162_LevelLoader_ForestObjectMap.bin" };
export class LevelLoader_ForestTiles32 extends BitmapAsset {
  static readonly assetId = "LevelLoader_ForestTiles32";
  static readonly assetPath = "images/291_LevelLoader_ForestTiles32.png";
  static override toString(): string { return "[class LevelLoader_ForestTiles32]"; }
  constructor() { super("LevelLoader_ForestTiles32"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestTiles32"] = { className: "LevelLoader_ForestTiles32", charId: "291", kind: "image", path: "images/291_LevelLoader_ForestTiles32.png" };
export class LevelLoader_ForestTiles64_1 extends BitmapAsset {
  static readonly assetId = "LevelLoader_ForestTiles64_1";
  static readonly assetPath = "images/163_LevelLoader_ForestTiles64_1.png";
  static override toString(): string { return "[class LevelLoader_ForestTiles64_1]"; }
  constructor() { super("LevelLoader_ForestTiles64_1"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestTiles64_1"] = { className: "LevelLoader_ForestTiles64_1", charId: "163", kind: "image", path: "images/163_LevelLoader_ForestTiles64_1.png" };
export class LevelLoader_ForestTiles64_2 extends BitmapAsset {
  static readonly assetId = "LevelLoader_ForestTiles64_2";
  static readonly assetPath = "images/161_LevelLoader_ForestTiles64_2.png";
  static override toString(): string { return "[class LevelLoader_ForestTiles64_2]"; }
  constructor() { super("LevelLoader_ForestTiles64_2"); }
}
EMBEDDED_ASSETS["LevelLoader_ForestTiles64_2"] = { className: "LevelLoader_ForestTiles64_2", charId: "161", kind: "image", path: "images/161_LevelLoader_ForestTiles64_2.png" };
export class LevelLoader_JunkyardMap32 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_JunkyardMap32";
  static readonly assetPath = "binaryData/147.bin";
  static override toString(): string { return "[class LevelLoader_JunkyardMap32]"; }
  constructor() { super("LevelLoader_JunkyardMap32"); }
}
EMBEDDED_ASSETS["LevelLoader_JunkyardMap32"] = { className: "LevelLoader_JunkyardMap32", charId: "147", kind: "binary", path: "binaryData/147.bin" };
export class LevelLoader_JunkyardMap64 extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_JunkyardMap64";
  static readonly assetPath = "binaryData/166.bin";
  static override toString(): string { return "[class LevelLoader_JunkyardMap64]"; }
  constructor() { super("LevelLoader_JunkyardMap64"); }
}
EMBEDDED_ASSETS["LevelLoader_JunkyardMap64"] = { className: "LevelLoader_JunkyardMap64", charId: "166", kind: "binary", path: "binaryData/166.bin" };
export class LevelLoader_JunkyardObjectMap extends ByteArrayAsset {
  static readonly assetId = "LevelLoader_JunkyardObjectMap";
  static readonly assetPath = "binaryData/211_LevelLoader_JunkyardObjectMap.bin";
  static override toString(): string { return "[class LevelLoader_JunkyardObjectMap]"; }
  constructor() { super("LevelLoader_JunkyardObjectMap"); }
}
EMBEDDED_ASSETS["LevelLoader_JunkyardObjectMap"] = { className: "LevelLoader_JunkyardObjectMap", charId: "211", kind: "binary", path: "binaryData/211_LevelLoader_JunkyardObjectMap.bin" };
export class LevelLoader_JunkYardTiles32 extends BitmapAsset {
  static readonly assetId = "LevelLoader_JunkYardTiles32";
  static readonly assetPath = "images/167.png";
  static override toString(): string { return "[class LevelLoader_JunkYardTiles32]"; }
  constructor() { super("LevelLoader_JunkYardTiles32"); }
}
EMBEDDED_ASSETS["LevelLoader_JunkYardTiles32"] = { className: "LevelLoader_JunkYardTiles32", charId: "167", kind: "image", path: "images/167.png" };
export class LevelLoader_JunkYardTiles64 extends BitmapAsset {
  static readonly assetId = "LevelLoader_JunkYardTiles64";
  static readonly assetPath = "images/272.png";
  static override toString(): string { return "[class LevelLoader_JunkYardTiles64]"; }
  constructor() { super("LevelLoader_JunkYardTiles64"); }
}
EMBEDDED_ASSETS["LevelLoader_JunkYardTiles64"] = { className: "LevelLoader_JunkYardTiles64", charId: "272", kind: "image", path: "images/272.png" };
export class LoseCutscene_CutsceneMusic extends SoundAsset {
  static readonly assetId = "LoseCutscene_CutsceneMusic";
  static readonly assetPath = "sounds/123_LoseCutscene_CutsceneMusic_LoseCutscene_CutsceneMusic.mp3";
  static override toString(): string { return "[class LoseCutscene_CutsceneMusic]"; }
  constructor() { super("LoseCutscene_CutsceneMusic"); }
}
EMBEDDED_ASSETS["LoseCutscene_CutsceneMusic"] = { className: "LoseCutscene_CutsceneMusic", charId: "123", kind: "sound", path: "sounds/123_LoseCutscene_CutsceneMusic_LoseCutscene_CutsceneMusic.mp3" };
export class LoseCutscene_ImgBG extends BitmapAsset {
  static readonly assetId = "LoseCutscene_ImgBG";
  static readonly assetPath = "images/256_LoseCutscene_ImgBG.png";
  static override toString(): string { return "[class LoseCutscene_ImgBG]"; }
  constructor() { super("LoseCutscene_ImgBG"); }
}
EMBEDDED_ASSETS["LoseCutscene_ImgBG"] = { className: "LoseCutscene_ImgBG", charId: "256", kind: "image", path: "images/256_LoseCutscene_ImgBG.png" };
export class LoseCutscene_ImgTalkers extends BitmapAsset {
  static readonly assetId = "LoseCutscene_ImgTalkers";
  static readonly assetPath = "images/250_LoseCutscene_ImgTalkers.png";
  static override toString(): string { return "[class LoseCutscene_ImgTalkers]"; }
  constructor() { super("LoseCutscene_ImgTalkers"); }
}
EMBEDDED_ASSETS["LoseCutscene_ImgTalkers"] = { className: "LoseCutscene_ImgTalkers", charId: "250", kind: "image", path: "images/250_LoseCutscene_ImgTalkers.png" };
export class LoseCutscene2_ImgBG extends BitmapAsset {
  static readonly assetId = "LoseCutscene2_ImgBG";
  static readonly assetPath = "images/255_LoseCutscene2_ImgBG.png";
  static override toString(): string { return "[class LoseCutscene2_ImgBG]"; }
  constructor() { super("LoseCutscene2_ImgBG"); }
}
EMBEDDED_ASSETS["LoseCutscene2_ImgBG"] = { className: "LoseCutscene2_ImgBG", charId: "255", kind: "image", path: "images/255_LoseCutscene2_ImgBG.png" };
export class LoseCutscene2_ImgTalkers extends BitmapAsset {
  static readonly assetId = "LoseCutscene2_ImgTalkers";
  static readonly assetPath = "images/295_LoseCutscene2_ImgTalkers.png";
  static override toString(): string { return "[class LoseCutscene2_ImgTalkers]"; }
  constructor() { super("LoseCutscene2_ImgTalkers"); }
}
EMBEDDED_ASSETS["LoseCutscene2_ImgTalkers"] = { className: "LoseCutscene2_ImgTalkers", charId: "295", kind: "image", path: "images/295_LoseCutscene2_ImgTalkers.png" };
export class MapSelect_ImgArrows extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgArrows";
  static readonly assetPath = "images/196_MapSelect_ImgArrows.png";
  static override toString(): string { return "[class MapSelect_ImgArrows]"; }
  constructor() { super("MapSelect_ImgArrows"); }
}
EMBEDDED_ASSETS["MapSelect_ImgArrows"] = { className: "MapSelect_ImgArrows", charId: "196", kind: "image", path: "images/196_MapSelect_ImgArrows.png" };
export class MapSelect_ImgBeachBG extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgBeachBG";
  static readonly assetPath = "images/131.png";
  static override toString(): string { return "[class MapSelect_ImgBeachBG]"; }
  constructor() { super("MapSelect_ImgBeachBG"); }
}
EMBEDDED_ASSETS["MapSelect_ImgBeachBG"] = { className: "MapSelect_ImgBeachBG", charId: "131", kind: "image", path: "images/131.png" };
export class MapSelect_ImgCityBG extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgCityBG";
  static readonly assetPath = "images/189.png";
  static override toString(): string { return "[class MapSelect_ImgCityBG]"; }
  constructor() { super("MapSelect_ImgCityBG"); }
}
EMBEDDED_ASSETS["MapSelect_ImgCityBG"] = { className: "MapSelect_ImgCityBG", charId: "189", kind: "image", path: "images/189.png" };
export class MapSelect_ImgFacilityBG extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgFacilityBG";
  static readonly assetPath = "images/169.png";
  static override toString(): string { return "[class MapSelect_ImgFacilityBG]"; }
  constructor() { super("MapSelect_ImgFacilityBG"); }
}
EMBEDDED_ASSETS["MapSelect_ImgFacilityBG"] = { className: "MapSelect_ImgFacilityBG", charId: "169", kind: "image", path: "images/169.png" };
export class MapSelect_ImgForestBG extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgForestBG";
  static readonly assetPath = "images/182.png";
  static override toString(): string { return "[class MapSelect_ImgForestBG]"; }
  constructor() { super("MapSelect_ImgForestBG"); }
}
EMBEDDED_ASSETS["MapSelect_ImgForestBG"] = { className: "MapSelect_ImgForestBG", charId: "182", kind: "image", path: "images/182.png" };
export class MapSelect_ImgJunkyarBG extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgJunkyarBG";
  static readonly assetPath = "images/134.png";
  static override toString(): string { return "[class MapSelect_ImgJunkyarBG]"; }
  constructor() { super("MapSelect_ImgJunkyarBG"); }
}
EMBEDDED_ASSETS["MapSelect_ImgJunkyarBG"] = { className: "MapSelect_ImgJunkyarBG", charId: "134", kind: "image", path: "images/134.png" };
export class MapSelect_ImgMaps extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgMaps";
  static readonly assetPath = "images/132_MapSelect_ImgMaps.png";
  static override toString(): string { return "[class MapSelect_ImgMaps]"; }
  constructor() { super("MapSelect_ImgMaps"); }
}
EMBEDDED_ASSETS["MapSelect_ImgMaps"] = { className: "MapSelect_ImgMaps", charId: "132", kind: "image", path: "images/132_MapSelect_ImgMaps.png" };
export class MapSelect_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgMoreGames";
  static readonly assetPath = "images/128.png";
  static override toString(): string { return "[class MapSelect_ImgMoreGames]"; }
  constructor() { super("MapSelect_ImgMoreGames"); }
}
EMBEDDED_ASSETS["MapSelect_ImgMoreGames"] = { className: "MapSelect_ImgMoreGames", charId: "128", kind: "image", path: "images/128.png" };
export class MapSelect_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgMoreGames2";
  static readonly assetPath = "images/219.png";
  static override toString(): string { return "[class MapSelect_ImgMoreGames2]"; }
  constructor() { super("MapSelect_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["MapSelect_ImgMoreGames2"] = { className: "MapSelect_ImgMoreGames2", charId: "219", kind: "image", path: "images/219.png" };
export class MapSelect_ImgSplash extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgSplash";
  static readonly assetPath = "images/191.png";
  static override toString(): string { return "[class MapSelect_ImgSplash]"; }
  constructor() { super("MapSelect_ImgSplash"); }
}
EMBEDDED_ASSETS["MapSelect_ImgSplash"] = { className: "MapSelect_ImgSplash", charId: "191", kind: "image", path: "images/191.png" };
export class MapSelect_ImgTrackBorder extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgTrackBorder";
  static readonly assetPath = "images/141_MapSelect_ImgTrackBorder.png";
  static override toString(): string { return "[class MapSelect_ImgTrackBorder]"; }
  constructor() { super("MapSelect_ImgTrackBorder"); }
}
EMBEDDED_ASSETS["MapSelect_ImgTrackBorder"] = { className: "MapSelect_ImgTrackBorder", charId: "141", kind: "image", path: "images/141_MapSelect_ImgTrackBorder.png" };
export class MapSelect_ImgTrophies extends BitmapAsset {
  static readonly assetId = "MapSelect_ImgTrophies";
  static readonly assetPath = "images/288_MapSelect_ImgTrophies.png";
  static override toString(): string { return "[class MapSelect_ImgTrophies]"; }
  constructor() { super("MapSelect_ImgTrophies"); }
}
EMBEDDED_ASSETS["MapSelect_ImgTrophies"] = { className: "MapSelect_ImgTrophies", charId: "288", kind: "image", path: "images/288_MapSelect_ImgTrophies.png" };
export class MenuState_ImgAdultSwim extends BitmapAsset {
  static readonly assetId = "MenuState_ImgAdultSwim";
  static readonly assetPath = "images/143_MenuState_ImgAdultSwim.png";
  static override toString(): string { return "[class MenuState_ImgAdultSwim]"; }
  constructor() { super("MenuState_ImgAdultSwim"); }
}
EMBEDDED_ASSETS["MenuState_ImgAdultSwim"] = { className: "MenuState_ImgAdultSwim", charId: "143", kind: "image", path: "images/143_MenuState_ImgAdultSwim.png" };
export class MenuState_ImgCactus extends BitmapAsset {
  static readonly assetId = "MenuState_ImgCactus";
  static readonly assetPath = "images/225_MenuState_ImgCactus.png";
  static override toString(): string { return "[class MenuState_ImgCactus]"; }
  constructor() { super("MenuState_ImgCactus"); }
}
EMBEDDED_ASSETS["MenuState_ImgCactus"] = { className: "MenuState_ImgCactus", charId: "225", kind: "image", path: "images/225_MenuState_ImgCactus.png" };
export class MenuState_ImgDoomlaser extends BitmapAsset {
  static readonly assetId = "MenuState_ImgDoomlaser";
  static readonly assetPath = "images/297_MenuState_ImgDoomlaser.png";
  static override toString(): string { return "[class MenuState_ImgDoomlaser]"; }
  constructor() { super("MenuState_ImgDoomlaser"); }
}
EMBEDDED_ASSETS["MenuState_ImgDoomlaser"] = { className: "MenuState_ImgDoomlaser", charId: "297", kind: "image", path: "images/297_MenuState_ImgDoomlaser.png" };
export class MenuState_ImgFire extends BitmapAsset {
  static readonly assetId = "MenuState_ImgFire";
  static readonly assetPath = "images/218_MenuState_ImgFire.png";
  static override toString(): string { return "[class MenuState_ImgFire]"; }
  constructor() { super("MenuState_ImgFire"); }
}
EMBEDDED_ASSETS["MenuState_ImgFire"] = { className: "MenuState_ImgFire", charId: "218", kind: "image", path: "images/218_MenuState_ImgFire.png" };
export class MenuState_ImgFlame extends BitmapAsset {
  static readonly assetId = "MenuState_ImgFlame";
  static readonly assetPath = "images/188.png";
  static override toString(): string { return "[class MenuState_ImgFlame]"; }
  constructor() { super("MenuState_ImgFlame"); }
}
EMBEDDED_ASSETS["MenuState_ImgFlame"] = { className: "MenuState_ImgFlame", charId: "188", kind: "image", path: "images/188.png" };
export class MenuState_ImgLeftHead extends BitmapAsset {
  static readonly assetId = "MenuState_ImgLeftHead";
  static readonly assetPath = "images/268_MenuState_ImgLeftHead.png";
  static override toString(): string { return "[class MenuState_ImgLeftHead]"; }
  constructor() { super("MenuState_ImgLeftHead"); }
}
EMBEDDED_ASSETS["MenuState_ImgLeftHead"] = { className: "MenuState_ImgLeftHead", charId: "268", kind: "image", path: "images/268_MenuState_ImgLeftHead.png" };
export class MenuState_ImgLogo extends BitmapAsset {
  static readonly assetId = "MenuState_ImgLogo";
  static readonly assetPath = "images/171_MenuState_ImgLogo.png";
  static override toString(): string { return "[class MenuState_ImgLogo]"; }
  constructor() { super("MenuState_ImgLogo"); }
}
EMBEDDED_ASSETS["MenuState_ImgLogo"] = { className: "MenuState_ImgLogo", charId: "171", kind: "image", path: "images/171_MenuState_ImgLogo.png" };
export class MenuState_ImgRightHead extends BitmapAsset {
  static readonly assetId = "MenuState_ImgRightHead";
  static readonly assetPath = "images/231_MenuState_ImgRightHead.png";
  static override toString(): string { return "[class MenuState_ImgRightHead]"; }
  constructor() { super("MenuState_ImgRightHead"); }
}
EMBEDDED_ASSETS["MenuState_ImgRightHead"] = { className: "MenuState_ImgRightHead", charId: "231", kind: "image", path: "images/231_MenuState_ImgRightHead.png" };
export class MenuState_ImgSplash extends BitmapAsset {
  static readonly assetId = "MenuState_ImgSplash";
  static readonly assetPath = "images/191.png";
  static override toString(): string { return "[class MenuState_ImgSplash]"; }
  constructor() { super("MenuState_ImgSplash"); }
}
EMBEDDED_ASSETS["MenuState_ImgSplash"] = { className: "MenuState_ImgSplash", charId: "191", kind: "image", path: "images/191.png" };
export class MenuState_IntroMusic extends SoundAsset {
  static readonly assetId = "MenuState_IntroMusic";
  static readonly assetPath = "sounds/64_MenuState_IntroMusic_MenuState_IntroMusic.mp3";
  static override toString(): string { return "[class MenuState_IntroMusic]"; }
  constructor() { super("MenuState_IntroMusic"); }
}
EMBEDDED_ASSETS["MenuState_IntroMusic"] = { className: "MenuState_IntroMusic", charId: "64", kind: "sound", path: "sounds/64_MenuState_IntroMusic_MenuState_IntroMusic.mp3" };
export class Monster_ImgMonsterIdle extends BitmapAsset {
  static readonly assetId = "Monster_ImgMonsterIdle";
  static readonly assetPath = "images/205_Monster_ImgMonsterIdle.png";
  static override toString(): string { return "[class Monster_ImgMonsterIdle]"; }
  constructor() { super("Monster_ImgMonsterIdle"); }
}
EMBEDDED_ASSETS["Monster_ImgMonsterIdle"] = { className: "Monster_ImgMonsterIdle", charId: "205", kind: "image", path: "images/205_Monster_ImgMonsterIdle.png" };
export class Monster_ImgMonsterRun extends BitmapAsset {
  static readonly assetId = "Monster_ImgMonsterRun";
  static readonly assetPath = "images/252_Monster_ImgMonsterRun.png";
  static override toString(): string { return "[class Monster_ImgMonsterRun]"; }
  constructor() { super("Monster_ImgMonsterRun"); }
}
EMBEDDED_ASSETS["Monster_ImgMonsterRun"] = { className: "Monster_ImgMonsterRun", charId: "252", kind: "image", path: "images/252_Monster_ImgMonsterRun.png" };
export class Obstacle_ImgWaypoint extends BitmapAsset {
  static readonly assetId = "Obstacle_ImgWaypoint";
  static readonly assetPath = "images/212.png";
  static override toString(): string { return "[class Obstacle_ImgWaypoint]"; }
  constructor() { super("Obstacle_ImgWaypoint"); }
}
EMBEDDED_ASSETS["Obstacle_ImgWaypoint"] = { className: "Obstacle_ImgWaypoint", charId: "212", kind: "image", path: "images/212.png" };
export class ParticleGenerator_ImgBigSmoke extends BitmapAsset {
  static readonly assetId = "ParticleGenerator_ImgBigSmoke";
  static readonly assetPath = "images/234_ParticleGenerator_ImgBigSmoke.png";
  static override toString(): string { return "[class ParticleGenerator_ImgBigSmoke]"; }
  constructor() { super("ParticleGenerator_ImgBigSmoke"); }
}
EMBEDDED_ASSETS["ParticleGenerator_ImgBigSmoke"] = { className: "ParticleGenerator_ImgBigSmoke", charId: "234", kind: "image", path: "images/234_ParticleGenerator_ImgBigSmoke.png" };
export class ParticleGenerator_ImgBlood extends BitmapAsset {
  static readonly assetId = "ParticleGenerator_ImgBlood";
  static readonly assetPath = "images/203.png";
  static override toString(): string { return "[class ParticleGenerator_ImgBlood]"; }
  constructor() { super("ParticleGenerator_ImgBlood"); }
}
EMBEDDED_ASSETS["ParticleGenerator_ImgBlood"] = { className: "ParticleGenerator_ImgBlood", charId: "203", kind: "image", path: "images/203.png" };
export class ParticleGenerator_ImgPuff extends BitmapAsset {
  static readonly assetId = "ParticleGenerator_ImgPuff";
  static readonly assetPath = "images/243_ParticleGenerator_ImgPuff.png";
  static override toString(): string { return "[class ParticleGenerator_ImgPuff]"; }
  constructor() { super("ParticleGenerator_ImgPuff"); }
}
EMBEDDED_ASSETS["ParticleGenerator_ImgPuff"] = { className: "ParticleGenerator_ImgPuff", charId: "243", kind: "image", path: "images/243_ParticleGenerator_ImgPuff.png" };
export class ParticleGenerator_ImgSmoke extends BitmapAsset {
  static readonly assetId = "ParticleGenerator_ImgSmoke";
  static readonly assetPath = "images/203.png";
  static override toString(): string { return "[class ParticleGenerator_ImgSmoke]"; }
  constructor() { super("ParticleGenerator_ImgSmoke"); }
}
EMBEDDED_ASSETS["ParticleGenerator_ImgSmoke"] = { className: "ParticleGenerator_ImgSmoke", charId: "203", kind: "image", path: "images/203.png" };
export class ParticleGenerator_ImgSplat extends BitmapAsset {
  static readonly assetId = "ParticleGenerator_ImgSplat";
  static readonly assetPath = "images/244_ParticleGenerator_ImgSplat.png";
  static override toString(): string { return "[class ParticleGenerator_ImgSplat]"; }
  constructor() { super("ParticleGenerator_ImgSplat"); }
}
EMBEDDED_ASSETS["ParticleGenerator_ImgSplat"] = { className: "ParticleGenerator_ImgSplat", charId: "244", kind: "image", path: "images/244_ParticleGenerator_ImgSplat.png" };
export class Pickup_ImgPickup extends BitmapAsset {
  static readonly assetId = "Pickup_ImgPickup";
  static readonly assetPath = "images/168_Pickup_ImgPickup.png";
  static override toString(): string { return "[class Pickup_ImgPickup]"; }
  constructor() { super("Pickup_ImgPickup"); }
}
EMBEDDED_ASSETS["Pickup_ImgPickup"] = { className: "Pickup_ImgPickup", charId: "168", kind: "image", path: "images/168_Pickup_ImgPickup.png" };
export class PlayState_ASBugSprite extends BitmapAsset {
  static readonly assetId = "PlayState_ASBugSprite";
  static readonly assetPath = "images/235_PlayState_ASBugSprite.png";
  static override toString(): string { return "[class PlayState_ASBugSprite]"; }
  constructor() { super("PlayState_ASBugSprite"); }
}
EMBEDDED_ASSETS["PlayState_ASBugSprite"] = { className: "PlayState_ASBugSprite", charId: "235", kind: "image", path: "images/235_PlayState_ASBugSprite.png" };
export class PlayState_ASBugSprite2 extends BitmapAsset {
  static readonly assetId = "PlayState_ASBugSprite2";
  static readonly assetPath = "images/157_PlayState_ASBugSprite2.png";
  static override toString(): string { return "[class PlayState_ASBugSprite2]"; }
  constructor() { super("PlayState_ASBugSprite2"); }
}
EMBEDDED_ASSETS["PlayState_ASBugSprite2"] = { className: "PlayState_ASBugSprite2", charId: "157", kind: "image", path: "images/157_PlayState_ASBugSprite2.png" };
export class PlayState_CityMap16 extends ByteArrayAsset {
  static readonly assetId = "PlayState_CityMap16";
  static readonly assetPath = "binaryData/183.bin";
  static override toString(): string { return "[class PlayState_CityMap16]"; }
  constructor() { super("PlayState_CityMap16"); }
}
EMBEDDED_ASSETS["PlayState_CityMap16"] = { className: "PlayState_CityMap16", charId: "183", kind: "binary", path: "binaryData/183.bin" };
export class PlayState_CityMap32 extends ByteArrayAsset {
  static readonly assetId = "PlayState_CityMap32";
  static readonly assetPath = "binaryData/142.bin";
  static override toString(): string { return "[class PlayState_CityMap32]"; }
  constructor() { super("PlayState_CityMap32"); }
}
EMBEDDED_ASSETS["PlayState_CityMap32"] = { className: "PlayState_CityMap32", charId: "142", kind: "binary", path: "binaryData/142.bin" };
export class PlayState_CityTiles16 extends BitmapAsset {
  static readonly assetId = "PlayState_CityTiles16";
  static readonly assetPath = "images/222.png";
  static override toString(): string { return "[class PlayState_CityTiles16]"; }
  constructor() { super("PlayState_CityTiles16"); }
}
EMBEDDED_ASSETS["PlayState_CityTiles16"] = { className: "PlayState_CityTiles16", charId: "222", kind: "image", path: "images/222.png" };
export class PlayState_CityTiles32 extends BitmapAsset {
  static readonly assetId = "PlayState_CityTiles32";
  static readonly assetPath = "images/201.png";
  static override toString(): string { return "[class PlayState_CityTiles32]"; }
  constructor() { super("PlayState_CityTiles32"); }
}
EMBEDDED_ASSETS["PlayState_CityTiles32"] = { className: "PlayState_CityTiles32", charId: "201", kind: "image", path: "images/201.png" };
export class PlayState_JunkyardMap32 extends ByteArrayAsset {
  static readonly assetId = "PlayState_JunkyardMap32";
  static readonly assetPath = "binaryData/147.bin";
  static override toString(): string { return "[class PlayState_JunkyardMap32]"; }
  constructor() { super("PlayState_JunkyardMap32"); }
}
EMBEDDED_ASSETS["PlayState_JunkyardMap32"] = { className: "PlayState_JunkyardMap32", charId: "147", kind: "binary", path: "binaryData/147.bin" };
export class PlayState_JunkyardMap64 extends ByteArrayAsset {
  static readonly assetId = "PlayState_JunkyardMap64";
  static readonly assetPath = "binaryData/166.bin";
  static override toString(): string { return "[class PlayState_JunkyardMap64]"; }
  constructor() { super("PlayState_JunkyardMap64"); }
}
EMBEDDED_ASSETS["PlayState_JunkyardMap64"] = { className: "PlayState_JunkyardMap64", charId: "166", kind: "binary", path: "binaryData/166.bin" };
export class PlayState_JunkYardTiles32 extends BitmapAsset {
  static readonly assetId = "PlayState_JunkYardTiles32";
  static readonly assetPath = "images/167.png";
  static override toString(): string { return "[class PlayState_JunkYardTiles32]"; }
  constructor() { super("PlayState_JunkYardTiles32"); }
}
EMBEDDED_ASSETS["PlayState_JunkYardTiles32"] = { className: "PlayState_JunkYardTiles32", charId: "167", kind: "image", path: "images/167.png" };
export class PlayState_JunkYardTiles64 extends BitmapAsset {
  static readonly assetId = "PlayState_JunkYardTiles64";
  static readonly assetPath = "images/272.png";
  static override toString(): string { return "[class PlayState_JunkYardTiles64]"; }
  constructor() { super("PlayState_JunkYardTiles64"); }
}
EMBEDDED_ASSETS["PlayState_JunkYardTiles64"] = { className: "PlayState_JunkYardTiles64", charId: "272", kind: "image", path: "images/272.png" };
export class PlayState_LevelOneMusic extends SoundAsset {
  static readonly assetId = "PlayState_LevelOneMusic";
  static readonly assetPath = "sounds/97_PlayState_LevelOneMusic_PlayState_LevelOneMusic.mp3";
  static override toString(): string { return "[class PlayState_LevelOneMusic]"; }
  constructor() { super("PlayState_LevelOneMusic"); }
}
EMBEDDED_ASSETS["PlayState_LevelOneMusic"] = { className: "PlayState_LevelOneMusic", charId: "97", kind: "sound", path: "sounds/97_PlayState_LevelOneMusic_PlayState_LevelOneMusic.mp3" };
export class PlayState_LevelTwoMusic extends SoundAsset {
  static readonly assetId = "PlayState_LevelTwoMusic";
  static readonly assetPath = "sounds/96_PlayState_LevelTwoMusic_PlayState_LevelTwoMusic.mp3";
  static override toString(): string { return "[class PlayState_LevelTwoMusic]"; }
  constructor() { super("PlayState_LevelTwoMusic"); }
}
EMBEDDED_ASSETS["PlayState_LevelTwoMusic"] = { className: "PlayState_LevelTwoMusic", charId: "96", kind: "sound", path: "sounds/96_PlayState_LevelTwoMusic_PlayState_LevelTwoMusic.mp3" };
export class PodiumState_ImgBGClouds extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgBGClouds";
  static readonly assetPath = "images/226_PodiumState_ImgBGClouds.png";
  static override toString(): string { return "[class PodiumState_ImgBGClouds]"; }
  constructor() { super("PodiumState_ImgBGClouds"); }
}
EMBEDDED_ASSETS["PodiumState_ImgBGClouds"] = { className: "PodiumState_ImgBGClouds", charId: "226", kind: "image", path: "images/226_PodiumState_ImgBGClouds.png" };
export class PodiumState_ImgLetterboxes extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgLetterboxes";
  static readonly assetPath = "images/230.png";
  static override toString(): string { return "[class PodiumState_ImgLetterboxes]"; }
  constructor() { super("PodiumState_ImgLetterboxes"); }
}
EMBEDDED_ASSETS["PodiumState_ImgLetterboxes"] = { className: "PodiumState_ImgLetterboxes", charId: "230", kind: "image", path: "images/230.png" };
export class PodiumState_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgMoreGames";
  static readonly assetPath = "images/154.png";
  static override toString(): string { return "[class PodiumState_ImgMoreGames]"; }
  constructor() { super("PodiumState_ImgMoreGames"); }
}
EMBEDDED_ASSETS["PodiumState_ImgMoreGames"] = { className: "PodiumState_ImgMoreGames", charId: "154", kind: "image", path: "images/154.png" };
export class PodiumState_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgMoreGames2";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class PodiumState_ImgMoreGames2]"; }
  constructor() { super("PodiumState_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["PodiumState_ImgMoreGames2"] = { className: "PodiumState_ImgMoreGames2", charId: "57", kind: "image", path: "images/57.png" };
export class PodiumState_ImgPodiumFG extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgPodiumFG";
  static readonly assetPath = "images/194_PodiumState_ImgPodiumFG.png";
  static override toString(): string { return "[class PodiumState_ImgPodiumFG]"; }
  constructor() { super("PodiumState_ImgPodiumFG"); }
}
EMBEDDED_ASSETS["PodiumState_ImgPodiumFG"] = { className: "PodiumState_ImgPodiumFG", charId: "194", kind: "image", path: "images/194_PodiumState_ImgPodiumFG.png" };
export class PodiumState_ImgWinner extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgWinner";
  static readonly assetPath = "images/181.png";
  static override toString(): string { return "[class PodiumState_ImgWinner]"; }
  constructor() { super("PodiumState_ImgWinner"); }
}
EMBEDDED_ASSETS["PodiumState_ImgWinner"] = { className: "PodiumState_ImgWinner", charId: "181", kind: "image", path: "images/181.png" };
export class PodiumState_ImgYellowCloud extends BitmapAsset {
  static readonly assetId = "PodiumState_ImgYellowCloud";
  static readonly assetPath = "images/227_PodiumState_ImgYellowCloud.png";
  static override toString(): string { return "[class PodiumState_ImgYellowCloud]"; }
  constructor() { super("PodiumState_ImgYellowCloud"); }
}
EMBEDDED_ASSETS["PodiumState_ImgYellowCloud"] = { className: "PodiumState_ImgYellowCloud", charId: "227", kind: "image", path: "images/227_PodiumState_ImgYellowCloud.png" };
export class PodiumState_InterstitialMusic extends SoundAsset {
  static readonly assetId = "PodiumState_InterstitialMusic";
  static readonly assetPath = "sounds/102_PodiumState_InterstitialMusic_PodiumState_InterstitialMusic.mp3";
  static override toString(): string { return "[class PodiumState_InterstitialMusic]"; }
  constructor() { super("PodiumState_InterstitialMusic"); }
}
EMBEDDED_ASSETS["PodiumState_InterstitialMusic"] = { className: "PodiumState_InterstitialMusic", charId: "102", kind: "sound", path: "sounds/102_PodiumState_InterstitialMusic_PodiumState_InterstitialMusic.mp3" };
export class PodiumWinner_ImgWinner extends BitmapAsset {
  static readonly assetId = "PodiumWinner_ImgWinner";
  static readonly assetPath = "images/181.png";
  static override toString(): string { return "[class PodiumWinner_ImgWinner]"; }
  constructor() { super("PodiumWinner_ImgWinner"); }
}
EMBEDDED_ASSETS["PodiumWinner_ImgWinner"] = { className: "PodiumWinner_ImgWinner", charId: "181", kind: "image", path: "images/181.png" };
export class Portrait_ImgPortrait1 extends BitmapAsset {
  static readonly assetId = "Portrait_ImgPortrait1";
  static readonly assetPath = "images/287.png";
  static override toString(): string { return "[class Portrait_ImgPortrait1]"; }
  constructor() { super("Portrait_ImgPortrait1"); }
}
EMBEDDED_ASSETS["Portrait_ImgPortrait1"] = { className: "Portrait_ImgPortrait1", charId: "287", kind: "image", path: "images/287.png" };
export class Portrait_ImgPortrait2 extends BitmapAsset {
  static readonly assetId = "Portrait_ImgPortrait2";
  static readonly assetPath = "images/287.png";
  static override toString(): string { return "[class Portrait_ImgPortrait2]"; }
  constructor() { super("Portrait_ImgPortrait2"); }
}
EMBEDDED_ASSETS["Portrait_ImgPortrait2"] = { className: "Portrait_ImgPortrait2", charId: "287", kind: "image", path: "images/287.png" };
export class Portrait_ImgPortrait3 extends BitmapAsset {
  static readonly assetId = "Portrait_ImgPortrait3";
  static readonly assetPath = "images/289_Portrait_ImgPortrait3.png";
  static override toString(): string { return "[class Portrait_ImgPortrait3]"; }
  constructor() { super("Portrait_ImgPortrait3"); }
}
EMBEDDED_ASSETS["Portrait_ImgPortrait3"] = { className: "Portrait_ImgPortrait3", charId: "289", kind: "image", path: "images/289_Portrait_ImgPortrait3.png" };
export class Portrait_ImgPortrait4 extends BitmapAsset {
  static readonly assetId = "Portrait_ImgPortrait4";
  static readonly assetPath = "images/290_Portrait_ImgPortrait4.png";
  static override toString(): string { return "[class Portrait_ImgPortrait4]"; }
  constructor() { super("Portrait_ImgPortrait4"); }
}
EMBEDDED_ASSETS["Portrait_ImgPortrait4"] = { className: "Portrait_ImgPortrait4", charId: "290", kind: "image", path: "images/290_Portrait_ImgPortrait4.png" };
export class Portrait_ImgPortraitHurt extends BitmapAsset {
  static readonly assetId = "Portrait_ImgPortraitHurt";
  static readonly assetPath = "images/242_Portrait_ImgPortraitHurt.png";
  static override toString(): string { return "[class Portrait_ImgPortraitHurt]"; }
  constructor() { super("Portrait_ImgPortraitHurt"); }
}
EMBEDDED_ASSETS["Portrait_ImgPortraitHurt"] = { className: "Portrait_ImgPortraitHurt", charId: "242", kind: "image", path: "images/242_Portrait_ImgPortraitHurt.png" };
export class Preloader_ImgBG extends BitmapAsset {
  static readonly assetId = "Preloader_ImgBG";
  static readonly assetPath = "images/60.png";
  static override toString(): string { return "[class Preloader_ImgBG]"; }
  constructor() { super("Preloader_ImgBG"); }
}
EMBEDDED_ASSETS["Preloader_ImgBG"] = { className: "Preloader_ImgBG", charId: "60", kind: "image", path: "images/60.png" };
export class Preloader_ImgCrowdLeft extends BitmapAsset {
  static readonly assetId = "Preloader_ImgCrowdLeft";
  static readonly assetPath = "images/45_Preloader_ImgCrowdLeft.png";
  static override toString(): string { return "[class Preloader_ImgCrowdLeft]"; }
  constructor() { super("Preloader_ImgCrowdLeft"); }
}
EMBEDDED_ASSETS["Preloader_ImgCrowdLeft"] = { className: "Preloader_ImgCrowdLeft", charId: "45", kind: "image", path: "images/45_Preloader_ImgCrowdLeft.png" };
export class Preloader_ImgCrowdRight extends BitmapAsset {
  static readonly assetId = "Preloader_ImgCrowdRight";
  static readonly assetPath = "images/63_Preloader_ImgCrowdRight.png";
  static override toString(): string { return "[class Preloader_ImgCrowdRight]"; }
  constructor() { super("Preloader_ImgCrowdRight"); }
}
EMBEDDED_ASSETS["Preloader_ImgCrowdRight"] = { className: "Preloader_ImgCrowdRight", charId: "63", kind: "image", path: "images/63_Preloader_ImgCrowdRight.png" };
export class Preloader_ImgHero extends BitmapAsset {
  static readonly assetId = "Preloader_ImgHero";
  static readonly assetPath = "images/55_Preloader_ImgHero.png";
  static override toString(): string { return "[class Preloader_ImgHero]"; }
  constructor() { super("Preloader_ImgHero"); }
}
EMBEDDED_ASSETS["Preloader_ImgHero"] = { className: "Preloader_ImgHero", charId: "55", kind: "image", path: "images/55_Preloader_ImgHero.png" };
export class Preloader_ImgHeroHead extends BitmapAsset {
  static readonly assetId = "Preloader_ImgHeroHead";
  static readonly assetPath = "images/46_Preloader_ImgHeroHead.png";
  static override toString(): string { return "[class Preloader_ImgHeroHead]"; }
  constructor() { super("Preloader_ImgHeroHead"); }
}
EMBEDDED_ASSETS["Preloader_ImgHeroHead"] = { className: "Preloader_ImgHeroHead", charId: "46", kind: "image", path: "images/46_Preloader_ImgHeroHead.png" };
export class Preloader_ImgLoading extends BitmapAsset {
  static readonly assetId = "Preloader_ImgLoading";
  static readonly assetPath = "images/52_Preloader_ImgLoading.png";
  static override toString(): string { return "[class Preloader_ImgLoading]"; }
  constructor() { super("Preloader_ImgLoading"); }
}
EMBEDDED_ASSETS["Preloader_ImgLoading"] = { className: "Preloader_ImgLoading", charId: "52", kind: "image", path: "images/52_Preloader_ImgLoading.png" };
export class Preloader_ImgLoadingTummy extends BitmapAsset {
  static readonly assetId = "Preloader_ImgLoadingTummy";
  static readonly assetPath = "images/58_Preloader_ImgLoadingTummy.png";
  static override toString(): string { return "[class Preloader_ImgLoadingTummy]"; }
  constructor() { super("Preloader_ImgLoadingTummy"); }
}
EMBEDDED_ASSETS["Preloader_ImgLoadingTummy"] = { className: "Preloader_ImgLoadingTummy", charId: "58", kind: "image", path: "images/58_Preloader_ImgLoadingTummy.png" };
export class Preloader_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "Preloader_ImgMoreGames";
  static readonly assetPath = "images/57.png";
  static override toString(): string { return "[class Preloader_ImgMoreGames]"; }
  constructor() { super("Preloader_ImgMoreGames"); }
}
EMBEDDED_ASSETS["Preloader_ImgMoreGames"] = { className: "Preloader_ImgMoreGames", charId: "57", kind: "image", path: "images/57.png" };
export class Preloader_ImgPlay extends BitmapAsset {
  static readonly assetId = "Preloader_ImgPlay";
  static readonly assetPath = "images/62_Preloader_ImgPlay.png";
  static override toString(): string { return "[class Preloader_ImgPlay]"; }
  constructor() { super("Preloader_ImgPlay"); }
}
EMBEDDED_ASSETS["Preloader_ImgPlay"] = { className: "Preloader_ImgPlay", charId: "62", kind: "image", path: "images/62_Preloader_ImgPlay.png" };
export class PukeBot_ImgPuke extends BitmapAsset {
  static readonly assetId = "PukeBot_ImgPuke";
  static readonly assetPath = "images/144_PukeBot_ImgPuke.png";
  static override toString(): string { return "[class PukeBot_ImgPuke]"; }
  constructor() { super("PukeBot_ImgPuke"); }
}
EMBEDDED_ASSETS["PukeBot_ImgPuke"] = { className: "PukeBot_ImgPuke", charId: "144", kind: "image", path: "images/144_PukeBot_ImgPuke.png" };
export class PukeBot_ImgRun extends BitmapAsset {
  static readonly assetId = "PukeBot_ImgRun";
  static readonly assetPath = "images/170_PukeBot_ImgRun.png";
  static override toString(): string { return "[class PukeBot_ImgRun]"; }
  constructor() { super("PukeBot_ImgRun"); }
}
EMBEDDED_ASSETS["PukeBot_ImgRun"] = { className: "PukeBot_ImgRun", charId: "170", kind: "image", path: "images/170_PukeBot_ImgRun.png" };
export class RankingState_ImgCheckerTile extends BitmapAsset {
  static readonly assetId = "RankingState_ImgCheckerTile";
  static readonly assetPath = "images/232_RankingState_ImgCheckerTile.png";
  static override toString(): string { return "[class RankingState_ImgCheckerTile]"; }
  constructor() { super("RankingState_ImgCheckerTile"); }
}
EMBEDDED_ASSETS["RankingState_ImgCheckerTile"] = { className: "RankingState_ImgCheckerTile", charId: "232", kind: "image", path: "images/232_RankingState_ImgCheckerTile.png" };
export class RankingState_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "RankingState_ImgMoreGames";
  static readonly assetPath = "images/128.png";
  static override toString(): string { return "[class RankingState_ImgMoreGames]"; }
  constructor() { super("RankingState_ImgMoreGames"); }
}
EMBEDDED_ASSETS["RankingState_ImgMoreGames"] = { className: "RankingState_ImgMoreGames", charId: "128", kind: "image", path: "images/128.png" };
export class RankingState_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "RankingState_ImgMoreGames2";
  static readonly assetPath = "images/219.png";
  static override toString(): string { return "[class RankingState_ImgMoreGames2]"; }
  constructor() { super("RankingState_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["RankingState_ImgMoreGames2"] = { className: "RankingState_ImgMoreGames2", charId: "219", kind: "image", path: "images/219.png" };
export class RankingState_ImgPlacementBorderOne extends BitmapAsset {
  static readonly assetId = "RankingState_ImgPlacementBorderOne";
  static readonly assetPath = "images/175_RankingState_ImgPlacementBorderOne.png";
  static override toString(): string { return "[class RankingState_ImgPlacementBorderOne]"; }
  constructor() { super("RankingState_ImgPlacementBorderOne"); }
}
EMBEDDED_ASSETS["RankingState_ImgPlacementBorderOne"] = { className: "RankingState_ImgPlacementBorderOne", charId: "175", kind: "image", path: "images/175_RankingState_ImgPlacementBorderOne.png" };
export class RankingState_ImgPlacementBorderTwo extends BitmapAsset {
  static readonly assetId = "RankingState_ImgPlacementBorderTwo";
  static readonly assetPath = "images/202_RankingState_ImgPlacementBorderTwo.png";
  static override toString(): string { return "[class RankingState_ImgPlacementBorderTwo]"; }
  constructor() { super("RankingState_ImgPlacementBorderTwo"); }
}
EMBEDDED_ASSETS["RankingState_ImgPlacementBorderTwo"] = { className: "RankingState_ImgPlacementBorderTwo", charId: "202", kind: "image", path: "images/202_RankingState_ImgPlacementBorderTwo.png" };
export class RoadArrow_ImgArrow extends BitmapAsset {
  static readonly assetId = "RoadArrow_ImgArrow";
  static readonly assetPath = "images/245_RoadArrow_ImgArrow.png";
  static override toString(): string { return "[class RoadArrow_ImgArrow]"; }
  constructor() { super("RoadArrow_ImgArrow"); }
}
EMBEDDED_ASSETS["RoadArrow_ImgArrow"] = { className: "RoadArrow_ImgArrow", charId: "245", kind: "image", path: "images/245_RoadArrow_ImgArrow.png" };
export class Runner_ImgArrow extends BitmapAsset {
  static readonly assetId = "Runner_ImgArrow";
  static readonly assetPath = "images/277_Runner_ImgArrow.png";
  static override toString(): string { return "[class Runner_ImgArrow]"; }
  constructor() { super("Runner_ImgArrow"); }
}
EMBEDDED_ASSETS["Runner_ImgArrow"] = { className: "Runner_ImgArrow", charId: "277", kind: "image", path: "images/277_Runner_ImgArrow.png" };
export class Runner_ImgHitWall extends BitmapAsset {
  static readonly assetId = "Runner_ImgHitWall";
  static readonly assetPath = "images/296_Runner_ImgHitWall.png";
  static override toString(): string { return "[class Runner_ImgHitWall]"; }
  constructor() { super("Runner_ImgHitWall"); }
}
EMBEDDED_ASSETS["Runner_ImgHitWall"] = { className: "Runner_ImgHitWall", charId: "296", kind: "image", path: "images/296_Runner_ImgHitWall.png" };
export class Runner_ImgRunning1 extends BitmapAsset {
  static readonly assetId = "Runner_ImgRunning1";
  static readonly assetPath = "images/281_Runner_ImgRunning1.png";
  static override toString(): string { return "[class Runner_ImgRunning1]"; }
  constructor() { super("Runner_ImgRunning1"); }
}
EMBEDDED_ASSETS["Runner_ImgRunning1"] = { className: "Runner_ImgRunning1", charId: "281", kind: "image", path: "images/281_Runner_ImgRunning1.png" };
export class Runner_ImgRunning2_1 extends BitmapAsset {
  static readonly assetId = "Runner_ImgRunning2_1";
  static readonly assetPath = "images/280_Runner_ImgRunning2_1.png";
  static override toString(): string { return "[class Runner_ImgRunning2_1]"; }
  constructor() { super("Runner_ImgRunning2_1"); }
}
EMBEDDED_ASSETS["Runner_ImgRunning2_1"] = { className: "Runner_ImgRunning2_1", charId: "280", kind: "image", path: "images/280_Runner_ImgRunning2_1.png" };
export class Runner_ImgRunning3_1 extends BitmapAsset {
  static readonly assetId = "Runner_ImgRunning3_1";
  static readonly assetPath = "images/241_Runner_ImgRunning3_1.png";
  static override toString(): string { return "[class Runner_ImgRunning3_1]"; }
  constructor() { super("Runner_ImgRunning3_1"); }
}
EMBEDDED_ASSETS["Runner_ImgRunning3_1"] = { className: "Runner_ImgRunning3_1", charId: "241", kind: "image", path: "images/241_Runner_ImgRunning3_1.png" };
export class Runner_ImgRunning4_1 extends BitmapAsset {
  static readonly assetId = "Runner_ImgRunning4_1";
  static readonly assetPath = "images/285_Runner_ImgRunning4_1.png";
  static override toString(): string { return "[class Runner_ImgRunning4_1]"; }
  constructor() { super("Runner_ImgRunning4_1"); }
}
EMBEDDED_ASSETS["Runner_ImgRunning4_1"] = { className: "Runner_ImgRunning4_1", charId: "285", kind: "image", path: "images/285_Runner_ImgRunning4_1.png" };
export class Runner_imgWin extends BitmapAsset {
  static readonly assetId = "Runner_imgWin";
  static readonly assetPath = "images/165_Runner_imgWin.png";
  static override toString(): string { return "[class Runner_imgWin]"; }
  constructor() { super("Runner_imgWin"); }
}
EMBEDDED_ASSETS["Runner_imgWin"] = { className: "Runner_imgWin", charId: "165", kind: "image", path: "images/165_Runner_imgWin.png" };
export class Runner_SndEn1 extends SoundAsset {
  static readonly assetId = "Runner_SndEn1";
  static readonly assetPath = "sounds/106_Runner_SndEn1_Runner_SndEn1.mp3";
  static override toString(): string { return "[class Runner_SndEn1]"; }
  constructor() { super("Runner_SndEn1"); }
}
EMBEDDED_ASSETS["Runner_SndEn1"] = { className: "Runner_SndEn1", charId: "106", kind: "sound", path: "sounds/106_Runner_SndEn1_Runner_SndEn1.mp3" };
export class Runner_SndEn2 extends SoundAsset {
  static readonly assetId = "Runner_SndEn2";
  static readonly assetPath = "sounds/107_Runner_SndEn2_Runner_SndEn2.mp3";
  static override toString(): string { return "[class Runner_SndEn2]"; }
  constructor() { super("Runner_SndEn2"); }
}
EMBEDDED_ASSETS["Runner_SndEn2"] = { className: "Runner_SndEn2", charId: "107", kind: "sound", path: "sounds/107_Runner_SndEn2_Runner_SndEn2.mp3" };
export class Runner_SndEn3 extends SoundAsset {
  static readonly assetId = "Runner_SndEn3";
  static readonly assetPath = "sounds/111_Runner_SndEn3_Runner_SndEn3.mp3";
  static override toString(): string { return "[class Runner_SndEn3]"; }
  constructor() { super("Runner_SndEn3"); }
}
EMBEDDED_ASSETS["Runner_SndEn3"] = { className: "Runner_SndEn3", charId: "111", kind: "sound", path: "sounds/111_Runner_SndEn3_Runner_SndEn3.mp3" };
export class Runner_SndEn4 extends SoundAsset {
  static readonly assetId = "Runner_SndEn4";
  static readonly assetPath = "sounds/110_Runner_SndEn4_Runner_SndEn4.mp3";
  static override toString(): string { return "[class Runner_SndEn4]"; }
  constructor() { super("Runner_SndEn4"); }
}
EMBEDDED_ASSETS["Runner_SndEn4"] = { className: "Runner_SndEn4", charId: "110", kind: "sound", path: "sounds/110_Runner_SndEn4_Runner_SndEn4.mp3" };
export class Runner_SndEn5 extends SoundAsset {
  static readonly assetId = "Runner_SndEn5";
  static readonly assetPath = "sounds/109_Runner_SndEn5_Runner_SndEn5.mp3";
  static override toString(): string { return "[class Runner_SndEn5]"; }
  constructor() { super("Runner_SndEn5"); }
}
EMBEDDED_ASSETS["Runner_SndEn5"] = { className: "Runner_SndEn5", charId: "109", kind: "sound", path: "sounds/109_Runner_SndEn5_Runner_SndEn5.mp3" };
export class Runner_SndEn6 extends SoundAsset {
  static readonly assetId = "Runner_SndEn6";
  static readonly assetPath = "sounds/108_Runner_SndEn6_Runner_SndEn6.mp3";
  static override toString(): string { return "[class Runner_SndEn6]"; }
  constructor() { super("Runner_SndEn6"); }
}
EMBEDDED_ASSETS["Runner_SndEn6"] = { className: "Runner_SndEn6", charId: "108", kind: "sound", path: "sounds/108_Runner_SndEn6_Runner_SndEn6.mp3" };
export class Runner_SndEn7 extends SoundAsset {
  static readonly assetId = "Runner_SndEn7";
  static readonly assetPath = "sounds/114_Runner_SndEn7_Runner_SndEn7.mp3";
  static override toString(): string { return "[class Runner_SndEn7]"; }
  constructor() { super("Runner_SndEn7"); }
}
EMBEDDED_ASSETS["Runner_SndEn7"] = { className: "Runner_SndEn7", charId: "114", kind: "sound", path: "sounds/114_Runner_SndEn7_Runner_SndEn7.mp3" };
export class Runner_SndEn8 extends SoundAsset {
  static readonly assetId = "Runner_SndEn8";
  static readonly assetPath = "sounds/113_Runner_SndEn8_Runner_SndEn8.mp3";
  static override toString(): string { return "[class Runner_SndEn8]"; }
  constructor() { super("Runner_SndEn8"); }
}
EMBEDDED_ASSETS["Runner_SndEn8"] = { className: "Runner_SndEn8", charId: "113", kind: "sound", path: "sounds/113_Runner_SndEn8_Runner_SndEn8.mp3" };
export class Runner_SndEn9 extends SoundAsset {
  static readonly assetId = "Runner_SndEn9";
  static readonly assetPath = "sounds/112_Runner_SndEn9_Runner_SndEn9.mp3";
  static override toString(): string { return "[class Runner_SndEn9]"; }
  constructor() { super("Runner_SndEn9"); }
}
EMBEDDED_ASSETS["Runner_SndEn9"] = { className: "Runner_SndEn9", charId: "112", kind: "sound", path: "sounds/112_Runner_SndEn9_Runner_SndEn9.mp3" };
export class Runner_SndOuch1 extends SoundAsset {
  static readonly assetId = "Runner_SndOuch1";
  static readonly assetPath = "sounds/115_Runner_SndOuch1_Runner_SndOuch1.mp3";
  static override toString(): string { return "[class Runner_SndOuch1]"; }
  constructor() { super("Runner_SndOuch1"); }
}
EMBEDDED_ASSETS["Runner_SndOuch1"] = { className: "Runner_SndOuch1", charId: "115", kind: "sound", path: "sounds/115_Runner_SndOuch1_Runner_SndOuch1.mp3" };
export class Runner_SndOuch2 extends SoundAsset {
  static readonly assetId = "Runner_SndOuch2";
  static readonly assetPath = "sounds/116_Runner_SndOuch2_Runner_SndOuch2.mp3";
  static override toString(): string { return "[class Runner_SndOuch2]"; }
  constructor() { super("Runner_SndOuch2"); }
}
EMBEDDED_ASSETS["Runner_SndOuch2"] = { className: "Runner_SndOuch2", charId: "116", kind: "sound", path: "sounds/116_Runner_SndOuch2_Runner_SndOuch2.mp3" };
export class Runner_SndOuch3 extends SoundAsset {
  static readonly assetId = "Runner_SndOuch3";
  static readonly assetPath = "sounds/117_Runner_SndOuch3_Runner_SndOuch3.mp3";
  static override toString(): string { return "[class Runner_SndOuch3]"; }
  constructor() { super("Runner_SndOuch3"); }
}
EMBEDDED_ASSETS["Runner_SndOuch3"] = { className: "Runner_SndOuch3", charId: "117", kind: "sound", path: "sounds/117_Runner_SndOuch3_Runner_SndOuch3.mp3" };
export class Runner_SndOuch4 extends SoundAsset {
  static readonly assetId = "Runner_SndOuch4";
  static readonly assetPath = "sounds/118_Runner_SndOuch4_Runner_SndOuch4.mp3";
  static override toString(): string { return "[class Runner_SndOuch4]"; }
  constructor() { super("Runner_SndOuch4"); }
}
EMBEDDED_ASSETS["Runner_SndOuch4"] = { className: "Runner_SndOuch4", charId: "118", kind: "sound", path: "sounds/118_Runner_SndOuch4_Runner_SndOuch4.mp3" };
export class ScrollingText_FontDialog extends FontAsset {
  static readonly assetId = "ScrollingText_FontDialog";
  static readonly assetPath = "fonts/269_ScrollingText_FontDialog_DIALOG.ttf";
  static override toString(): string { return "[class ScrollingText_FontDialog]"; }
  constructor() { super("ScrollingText_FontDialog"); }
}
EMBEDDED_ASSETS["ScrollingText_FontDialog"] = { className: "ScrollingText_FontDialog", charId: "269", kind: "font", path: "fonts/269_ScrollingText_FontDialog_DIALOG.ttf" };
export class ScrollingText_SndChat extends SoundAsset {
  static readonly assetId = "ScrollingText_SndChat";
  static readonly assetPath = "sounds/105_ScrollingText_SndChat_ScrollingText_SndChat.mp3";
  static override toString(): string { return "[class ScrollingText_SndChat]"; }
  constructor() { super("ScrollingText_SndChat"); }
}
EMBEDDED_ASSETS["ScrollingText_SndChat"] = { className: "ScrollingText_SndChat", charId: "105", kind: "sound", path: "sounds/105_ScrollingText_SndChat_ScrollingText_SndChat.mp3" };
export class SmallHouse_ImgFoodCart extends BitmapAsset {
  static readonly assetId = "SmallHouse_ImgFoodCart";
  static readonly assetPath = "images/177_SmallHouse_ImgFoodCart.png";
  static override toString(): string { return "[class SmallHouse_ImgFoodCart]"; }
  constructor() { super("SmallHouse_ImgFoodCart"); }
}
EMBEDDED_ASSETS["SmallHouse_ImgFoodCart"] = { className: "SmallHouse_ImgFoodCart", charId: "177", kind: "image", path: "images/177_SmallHouse_ImgFoodCart.png" };
export class SmallHouse_ImgSmallHouse extends BitmapAsset {
  static readonly assetId = "SmallHouse_ImgSmallHouse";
  static readonly assetPath = "images/173_SmallHouse_ImgSmallHouse.png";
  static override toString(): string { return "[class SmallHouse_ImgSmallHouse]"; }
  constructor() { super("SmallHouse_ImgSmallHouse"); }
}
EMBEDDED_ASSETS["SmallHouse_ImgSmallHouse"] = { className: "SmallHouse_ImgSmallHouse", charId: "173", kind: "image", path: "images/173_SmallHouse_ImgSmallHouse.png" };
export class SmokeBot_ImgSmokeBot extends BitmapAsset {
  static readonly assetId = "SmokeBot_ImgSmokeBot";
  static readonly assetPath = "images/129_SmokeBot_ImgSmokeBot.png";
  static override toString(): string { return "[class SmokeBot_ImgSmokeBot]"; }
  constructor() { super("SmokeBot_ImgSmokeBot"); }
}
EMBEDDED_ASSETS["SmokeBot_ImgSmokeBot"] = { className: "SmokeBot_ImgSmokeBot", charId: "129", kind: "image", path: "images/129_SmokeBot_ImgSmokeBot.png" };
export class SmokeBot_ImgSmokeBotAngry extends BitmapAsset {
  static readonly assetId = "SmokeBot_ImgSmokeBotAngry";
  static readonly assetPath = "images/249_SmokeBot_ImgSmokeBotAngry.png";
  static override toString(): string { return "[class SmokeBot_ImgSmokeBotAngry]"; }
  constructor() { super("SmokeBot_ImgSmokeBotAngry"); }
}
EMBEDDED_ASSETS["SmokeBot_ImgSmokeBotAngry"] = { className: "SmokeBot_ImgSmokeBotAngry", charId: "249", kind: "image", path: "images/249_SmokeBot_ImgSmokeBotAngry.png" };
export class SmudgeBot_ImgPuke extends BitmapAsset {
  static readonly assetId = "SmudgeBot_ImgPuke";
  static readonly assetPath = "images/130_SmudgeBot_ImgPuke.png";
  static override toString(): string { return "[class SmudgeBot_ImgPuke]"; }
  constructor() { super("SmudgeBot_ImgPuke"); }
}
EMBEDDED_ASSETS["SmudgeBot_ImgPuke"] = { className: "SmudgeBot_ImgPuke", charId: "130", kind: "image", path: "images/130_SmudgeBot_ImgPuke.png" };
export class SmudgeBot_ImgRun extends BitmapAsset {
  static readonly assetId = "SmudgeBot_ImgRun";
  static readonly assetPath = "images/199_SmudgeBot_ImgRun.png";
  static override toString(): string { return "[class SmudgeBot_ImgRun]"; }
  constructor() { super("SmudgeBot_ImgRun"); }
}
EMBEDDED_ASSETS["SmudgeBot_ImgRun"] = { className: "SmudgeBot_ImgRun", charId: "199", kind: "image", path: "images/199_SmudgeBot_ImgRun.png" };
export class SnapClam_ImgClam extends BitmapAsset {
  static readonly assetId = "SnapClam_ImgClam";
  static readonly assetPath = "images/294_SnapClam_ImgClam.png";
  static override toString(): string { return "[class SnapClam_ImgClam]"; }
  constructor() { super("SnapClam_ImgClam"); }
}
EMBEDDED_ASSETS["SnapClam_ImgClam"] = { className: "SnapClam_ImgClam", charId: "294", kind: "image", path: "images/294_SnapClam_ImgClam.png" };
export class TempObstacle_ImgBottle extends BitmapAsset {
  static readonly assetId = "TempObstacle_ImgBottle";
  static readonly assetPath = "images/192_TempObstacle_ImgBottle.png";
  static override toString(): string { return "[class TempObstacle_ImgBottle]"; }
  constructor() { super("TempObstacle_ImgBottle"); }
}
EMBEDDED_ASSETS["TempObstacle_ImgBottle"] = { className: "TempObstacle_ImgBottle", charId: "192", kind: "image", path: "images/192_TempObstacle_ImgBottle.png" };
export class TempObstacle_ImgInventory extends BitmapAsset {
  static readonly assetId = "TempObstacle_ImgInventory";
  static readonly assetPath = "images/213.png";
  static override toString(): string { return "[class TempObstacle_ImgInventory]"; }
  constructor() { super("TempObstacle_ImgInventory"); }
}
EMBEDDED_ASSETS["TempObstacle_ImgInventory"] = { className: "TempObstacle_ImgInventory", charId: "213", kind: "image", path: "images/213.png" };
export class TempObstacle_ImgVomitPuddle extends BitmapAsset {
  static readonly assetId = "TempObstacle_ImgVomitPuddle";
  static readonly assetPath = "images/187_TempObstacle_ImgVomitPuddle.png";
  static override toString(): string { return "[class TempObstacle_ImgVomitPuddle]"; }
  constructor() { super("TempObstacle_ImgVomitPuddle"); }
}
EMBEDDED_ASSETS["TempObstacle_ImgVomitPuddle"] = { className: "TempObstacle_ImgVomitPuddle", charId: "187", kind: "image", path: "images/187_TempObstacle_ImgVomitPuddle.png" };
export class TrafficLight_ImgLetterboxes extends BitmapAsset {
  static readonly assetId = "TrafficLight_ImgLetterboxes";
  static readonly assetPath = "images/230.png";
  static override toString(): string { return "[class TrafficLight_ImgLetterboxes]"; }
  constructor() { super("TrafficLight_ImgLetterboxes"); }
}
EMBEDDED_ASSETS["TrafficLight_ImgLetterboxes"] = { className: "TrafficLight_ImgLetterboxes", charId: "230", kind: "image", path: "images/230.png" };
export class TrafficLight_ImgTrafficLight extends BitmapAsset {
  static readonly assetId = "TrafficLight_ImgTrafficLight";
  static readonly assetPath = "images/299_TrafficLight_ImgTrafficLight.png";
  static override toString(): string { return "[class TrafficLight_ImgTrafficLight]"; }
  constructor() { super("TrafficLight_ImgTrafficLight"); }
}
EMBEDDED_ASSETS["TrafficLight_ImgTrafficLight"] = { className: "TrafficLight_ImgTrafficLight", charId: "299", kind: "image", path: "images/299_TrafficLight_ImgTrafficLight.png" };
export class TrafficLight_SndDone extends SoundAsset {
  static readonly assetId = "TrafficLight_SndDone";
  static readonly assetPath = "sounds/120_TrafficLight_SndDone_TrafficLight_SndDone.mp3";
  static override toString(): string { return "[class TrafficLight_SndDone]"; }
  constructor() { super("TrafficLight_SndDone"); }
}
EMBEDDED_ASSETS["TrafficLight_SndDone"] = { className: "TrafficLight_SndDone", charId: "120", kind: "sound", path: "sounds/120_TrafficLight_SndDone_TrafficLight_SndDone.mp3" };
export class TrafficLight_SndTick extends SoundAsset {
  static readonly assetId = "TrafficLight_SndTick";
  static readonly assetPath = "sounds/119_TrafficLight_SndTick_TrafficLight_SndTick.mp3";
  static override toString(): string { return "[class TrafficLight_SndTick]"; }
  constructor() { super("TrafficLight_SndTick"); }
}
EMBEDDED_ASSETS["TrafficLight_SndTick"] = { className: "TrafficLight_SndTick", charId: "119", kind: "sound", path: "sounds/119_TrafficLight_SndTick_TrafficLight_SndTick.mp3" };
export class Trash_ImgTrash extends BitmapAsset {
  static readonly assetId = "Trash_ImgTrash";
  static readonly assetPath = "images/240_Trash_ImgTrash.png";
  static override toString(): string { return "[class Trash_ImgTrash]"; }
  constructor() { super("Trash_ImgTrash"); }
}
EMBEDDED_ASSETS["Trash_ImgTrash"] = { className: "Trash_ImgTrash", charId: "240", kind: "image", path: "images/240_Trash_ImgTrash.png" };
export class UpgradeState_ImgBottomUpgradeBorder extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgBottomUpgradeBorder";
  static readonly assetPath = "images/275_UpgradeState_ImgBottomUpgradeBorder.png";
  static override toString(): string { return "[class UpgradeState_ImgBottomUpgradeBorder]"; }
  constructor() { super("UpgradeState_ImgBottomUpgradeBorder"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgBottomUpgradeBorder"] = { className: "UpgradeState_ImgBottomUpgradeBorder", charId: "275", kind: "image", path: "images/275_UpgradeState_ImgBottomUpgradeBorder.png" };
export class UpgradeState_ImgMoreGames extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgMoreGames";
  static readonly assetPath = "images/128.png";
  static override toString(): string { return "[class UpgradeState_ImgMoreGames]"; }
  constructor() { super("UpgradeState_ImgMoreGames"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgMoreGames"] = { className: "UpgradeState_ImgMoreGames", charId: "128", kind: "image", path: "images/128.png" };
export class UpgradeState_ImgMoreGames2 extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgMoreGames2";
  static readonly assetPath = "images/219.png";
  static override toString(): string { return "[class UpgradeState_ImgMoreGames2]"; }
  constructor() { super("UpgradeState_ImgMoreGames2"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgMoreGames2"] = { className: "UpgradeState_ImgMoreGames2", charId: "219", kind: "image", path: "images/219.png" };
export class UpgradeState_ImgTopUpgradeBorder extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgTopUpgradeBorder";
  static readonly assetPath = "images/179_UpgradeState_ImgTopUpgradeBorder.png";
  static override toString(): string { return "[class UpgradeState_ImgTopUpgradeBorder]"; }
  constructor() { super("UpgradeState_ImgTopUpgradeBorder"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgTopUpgradeBorder"] = { className: "UpgradeState_ImgTopUpgradeBorder", charId: "179", kind: "image", path: "images/179_UpgradeState_ImgTopUpgradeBorder.png" };
export class UpgradeState_ImgUpgradeArrow extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeArrow";
  static readonly assetPath = "images/220_UpgradeState_ImgUpgradeArrow.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeArrow]"; }
  constructor() { super("UpgradeState_ImgUpgradeArrow"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeArrow"] = { className: "UpgradeState_ImgUpgradeArrow", charId: "220", kind: "image", path: "images/220_UpgradeState_ImgUpgradeArrow.png" };
export class UpgradeState_ImgUpgradeHead extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeHead";
  static readonly assetPath = "images/178_UpgradeState_ImgUpgradeHead.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeHead]"; }
  constructor() { super("UpgradeState_ImgUpgradeHead"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeHead"] = { className: "UpgradeState_ImgUpgradeHead", charId: "178", kind: "image", path: "images/178_UpgradeState_ImgUpgradeHead.png" };
export class UpgradeState_ImgUpgradeLegs extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeLegs";
  static readonly assetPath = "images/262_UpgradeState_ImgUpgradeLegs.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeLegs]"; }
  constructor() { super("UpgradeState_ImgUpgradeLegs"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeLegs"] = { className: "UpgradeState_ImgUpgradeLegs", charId: "262", kind: "image", path: "images/262_UpgradeState_ImgUpgradeLegs.png" };
export class UpgradeState_ImgUpgradeRect extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeRect";
  static readonly assetPath = "images/216_UpgradeState_ImgUpgradeRect.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeRect]"; }
  constructor() { super("UpgradeState_ImgUpgradeRect"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeRect"] = { className: "UpgradeState_ImgUpgradeRect", charId: "216", kind: "image", path: "images/216_UpgradeState_ImgUpgradeRect.png" };
export class UpgradeState_ImgUpgradeShoulders extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeShoulders";
  static readonly assetPath = "images/159_UpgradeState_ImgUpgradeShoulders.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeShoulders]"; }
  constructor() { super("UpgradeState_ImgUpgradeShoulders"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeShoulders"] = { className: "UpgradeState_ImgUpgradeShoulders", charId: "159", kind: "image", path: "images/159_UpgradeState_ImgUpgradeShoulders.png" };
export class UpgradeState_ImgUpgradeTextBox extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeTextBox";
  static readonly assetPath = "images/180_UpgradeState_ImgUpgradeTextBox.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeTextBox]"; }
  constructor() { super("UpgradeState_ImgUpgradeTextBox"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeTextBox"] = { className: "UpgradeState_ImgUpgradeTextBox", charId: "180", kind: "image", path: "images/180_UpgradeState_ImgUpgradeTextBox.png" };
export class UpgradeState_ImgUpgradeTiles extends BitmapAsset {
  static readonly assetId = "UpgradeState_ImgUpgradeTiles";
  static readonly assetPath = "images/60.png";
  static override toString(): string { return "[class UpgradeState_ImgUpgradeTiles]"; }
  constructor() { super("UpgradeState_ImgUpgradeTiles"); }
}
EMBEDDED_ASSETS["UpgradeState_ImgUpgradeTiles"] = { className: "UpgradeState_ImgUpgradeTiles", charId: "60", kind: "image", path: "images/60.png" };
export class WayPoint_ImgWaypoint extends BitmapAsset {
  static readonly assetId = "WayPoint_ImgWaypoint";
  static readonly assetPath = "images/212.png";
  static override toString(): string { return "[class WayPoint_ImgWaypoint]"; }
  constructor() { super("WayPoint_ImgWaypoint"); }
}
EMBEDDED_ASSETS["WayPoint_ImgWaypoint"] = { className: "WayPoint_ImgWaypoint", charId: "212", kind: "image", path: "images/212.png" };
export class WinCutscene1_CutsceneMusic extends SoundAsset {
  static readonly assetId = "WinCutscene1_CutsceneMusic";
  static readonly assetPath = "sounds/122_WinCutscene1_CutsceneMusic_WinCutscene1_CutsceneMusic.mp3";
  static override toString(): string { return "[class WinCutscene1_CutsceneMusic]"; }
  constructor() { super("WinCutscene1_CutsceneMusic"); }
}
EMBEDDED_ASSETS["WinCutscene1_CutsceneMusic"] = { className: "WinCutscene1_CutsceneMusic", charId: "122", kind: "sound", path: "sounds/122_WinCutscene1_CutsceneMusic_WinCutscene1_CutsceneMusic.mp3" };
export class WinCutscene1_ImgBG extends BitmapAsset {
  static readonly assetId = "WinCutscene1_ImgBG";
  static readonly assetPath = "images/223_WinCutscene1_ImgBG.png";
  static override toString(): string { return "[class WinCutscene1_ImgBG]"; }
  constructor() { super("WinCutscene1_ImgBG"); }
}
EMBEDDED_ASSETS["WinCutscene1_ImgBG"] = { className: "WinCutscene1_ImgBG", charId: "223", kind: "image", path: "images/223_WinCutscene1_ImgBG.png" };
export class WinCutscene1_ImgTalkers extends BitmapAsset {
  static readonly assetId = "WinCutscene1_ImgTalkers";
  static readonly assetPath = "images/286_WinCutscene1_ImgTalkers.png";
  static override toString(): string { return "[class WinCutscene1_ImgTalkers]"; }
  constructor() { super("WinCutscene1_ImgTalkers"); }
}
EMBEDDED_ASSETS["WinCutscene1_ImgTalkers"] = { className: "WinCutscene1_ImgTalkers", charId: "286", kind: "image", path: "images/286_WinCutscene1_ImgTalkers.png" };
export class WinCutscene2_CutsceneMusic extends SoundAsset {
  static readonly assetId = "WinCutscene2_CutsceneMusic";
  static readonly assetPath = "sounds/124_WinCutscene2_CutsceneMusic_WinCutscene2_CutsceneMusic.mp3";
  static override toString(): string { return "[class WinCutscene2_CutsceneMusic]"; }
  constructor() { super("WinCutscene2_CutsceneMusic"); }
}
EMBEDDED_ASSETS["WinCutscene2_CutsceneMusic"] = { className: "WinCutscene2_CutsceneMusic", charId: "124", kind: "sound", path: "sounds/124_WinCutscene2_CutsceneMusic_WinCutscene2_CutsceneMusic.mp3" };
export class WinCutscene2_ImgBG extends BitmapAsset {
  static readonly assetId = "WinCutscene2_ImgBG";
  static readonly assetPath = "images/137_WinCutscene2_ImgBG.png";
  static override toString(): string { return "[class WinCutscene2_ImgBG]"; }
  constructor() { super("WinCutscene2_ImgBG"); }
}
EMBEDDED_ASSETS["WinCutscene2_ImgBG"] = { className: "WinCutscene2_ImgBG", charId: "137", kind: "image", path: "images/137_WinCutscene2_ImgBG.png" };
export class WinCutscene2_ImgTalkers extends BitmapAsset {
  static readonly assetId = "WinCutscene2_ImgTalkers";
  static readonly assetPath = "images/140_WinCutscene2_ImgTalkers.png";
  static override toString(): string { return "[class WinCutscene2_ImgTalkers]"; }
  constructor() { super("WinCutscene2_ImgTalkers"); }
}
EMBEDDED_ASSETS["WinCutscene2_ImgTalkers"] = { className: "WinCutscene2_ImgTalkers", charId: "140", kind: "image", path: "images/140_WinCutscene2_ImgTalkers.png" };
export class WinCutscene3_CutsceneMusic extends SoundAsset {
  static readonly assetId = "WinCutscene3_CutsceneMusic";
  static readonly assetPath = "sounds/125_WinCutscene3_CutsceneMusic_WinCutscene3_CutsceneMusic.mp3";
  static override toString(): string { return "[class WinCutscene3_CutsceneMusic]"; }
  constructor() { super("WinCutscene3_CutsceneMusic"); }
}
EMBEDDED_ASSETS["WinCutscene3_CutsceneMusic"] = { className: "WinCutscene3_CutsceneMusic", charId: "125", kind: "sound", path: "sounds/125_WinCutscene3_CutsceneMusic_WinCutscene3_CutsceneMusic.mp3" };
export class WinCutscene3_ImgBG extends BitmapAsset {
  static readonly assetId = "WinCutscene3_ImgBG";
  static readonly assetPath = "images/126_WinCutscene3_ImgBG.png";
  static override toString(): string { return "[class WinCutscene3_ImgBG]"; }
  constructor() { super("WinCutscene3_ImgBG"); }
}
EMBEDDED_ASSETS["WinCutscene3_ImgBG"] = { className: "WinCutscene3_ImgBG", charId: "126", kind: "image", path: "images/126_WinCutscene3_ImgBG.png" };
export class WinCutscene3_ImgTalkers extends BitmapAsset {
  static readonly assetId = "WinCutscene3_ImgTalkers";
  static readonly assetPath = "images/214_WinCutscene3_ImgTalkers.png";
  static override toString(): string { return "[class WinCutscene3_ImgTalkers]"; }
  constructor() { super("WinCutscene3_ImgTalkers"); }
}
EMBEDDED_ASSETS["WinCutscene3_ImgTalkers"] = { className: "WinCutscene3_ImgTalkers", charId: "214", kind: "image", path: "images/214_WinCutscene3_ImgTalkers.png" };
export class Woman_ImgWomanAngry extends BitmapAsset {
  static readonly assetId = "Woman_ImgWomanAngry";
  static readonly assetPath = "images/139_Woman_ImgWomanAngry.png";
  static override toString(): string { return "[class Woman_ImgWomanAngry]"; }
  constructor() { super("Woman_ImgWomanAngry"); }
}
EMBEDDED_ASSETS["Woman_ImgWomanAngry"] = { className: "Woman_ImgWomanAngry", charId: "139", kind: "image", path: "images/139_Woman_ImgWomanAngry.png" };
export class Woman_ImgWomanWalk extends BitmapAsset {
  static readonly assetId = "Woman_ImgWomanWalk";
  static readonly assetPath = "images/158_Woman_ImgWomanWalk.png";
  static override toString(): string { return "[class Woman_ImgWomanWalk]"; }
  constructor() { super("Woman_ImgWomanWalk"); }
}
EMBEDDED_ASSETS["Woman_ImgWomanWalk"] = { className: "Woman_ImgWomanWalk", charId: "158", kind: "image", path: "images/158_Woman_ImgWomanWalk.png" };
