// Embedded asset base classes (`mx.core.*Asset`), backed by the active `AssetStore`.

import { getPlatform } from "../ports.ts";
import { Bitmap, BitmapData, Sprite } from "./display.ts";
import { Sound } from "./media.ts";
import { ByteArray } from "./utils.ts";

export class BitmapAsset extends Bitmap {
  constructor(assetId = "") {
    const img = assetId ? getPlatform().assets.getImage(assetId) : null;
    if (!img) {
      throw new Error(`BitmapAsset: image asset "${assetId}" is not loaded in AssetStore`);
    }
    super(BitmapData.fromRgba(img.width, img.height, img.rgba));
  }
}

export class SoundAsset extends Sound {
  constructor(assetId = "") {
    super(assetId);
  }
}

export class ByteArrayAsset extends ByteArray {
  constructor(assetId = "") {
    const bytes = assetId ? getPlatform().assets.getBinary(assetId) : null;
    if (!bytes) {
      throw new Error(`ByteArrayAsset: binary asset "${assetId}" is not loaded in AssetStore`);
    }
    super(bytes);
  }
}

export class FontAsset {
  readonly assetId: string;
  constructor(assetId = "") {
    this.assetId = assetId;
  }
}

export class SpriteAsset extends Sprite {
  readonly assetId: string;
  constructor(assetId = "") {
    super();
    this.assetId = assetId;
  }
}
