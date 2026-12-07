// Minimal faithful implementation of `flash.net.*`.

import { getPlatform, getPlatformGeneration, tryGetPlatform } from "../ports.ts";
import { EventDispatcher, IOErrorEvent } from "./events.ts";

export class SharedObjectFlushStatus {
  static readonly FLUSHED = "flushed";
  static readonly PENDING = "pending";
}

export class URLRequestMethod {
  static readonly GET = "GET";
  static readonly POST = "POST";
}

export class URLVariables {
  [key: string]: any;
}

export class URLRequest {
  method = URLRequestMethod.GET;
  data: any = null;
  constructor(public url = "") {}
}

export class URLLoader extends EventDispatcher {
  data: any = null;
  load(_req: URLRequest): void {
    // Online high-score / external servers (adultswim.com, etc.) are gone;
    // behave as a failed connection, matching the contract's accepted difference.
    this.dispatchEvent(new IOErrorEvent(IOErrorEvent.IO_ERROR, false, false, "offline"));
  }
}

export function navigateToURL(req: URLRequest, target?: string): void {
  getPlatform().openUrl(req.url, target);
}

export class SharedObject {
  private _data: Record<string, any> = {};
  private _loadedGen = -1;
  private readonly _name: string;

  private constructor(name: string) {
    this._name = name;
    this.syncFromPlatform();
  }

  private syncFromPlatform(): void {
    const platform = tryGetPlatform();
    if (!platform) return;
    const gen = getPlatformGeneration();
    if (this._loadedGen !== gen) {
      const existing = platform.storage.get(this._name);
      this._data = existing ?? {};
      this._loadedGen = gen;
    }
  }

  get data(): Record<string, any> {
    this.syncFromPlatform();
    return this._data;
  }

  static getLocal(name: string, _localPath?: string): SharedObject {
    return new SharedObject(name);
  }

  flush(_minDiskSpace = 0): string {
    this.syncFromPlatform();
    getPlatform().storage.set(this._name, this._data);
    return SharedObjectFlushStatus.FLUSHED;
  }

  clear(): void {
    const d = this.data;
    for (const k of Object.keys(d)) delete d[k];
    this.flush();
  }
}
