// Minimal faithful implementation of `flash.net.*`.

import { getPlatform } from "../ports.ts";
import { EventDispatcher, IOErrorEvent } from "./events.ts";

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
  readonly data: Record<string, any>;
  private readonly _name: string;

  private constructor(name: string, data: Record<string, any>) {
    this._name = name;
    this.data = data;
  }

  static getLocal(name: string, _localPath?: string): SharedObject {
    try {
      const existing = getPlatform().storage.get(name);
      return new SharedObject(name, existing ?? {});
    } catch {
      // Static field initializer (e.g. `GameData.SaveData = SharedObject.getLocal("userData")`)
      // may run at module load time before `FlxHost` sets the active platform.
      return new SharedObject(name, {});
    }
  }

  flush(_minDiskSpace = 0): string {
    getPlatform().storage.set(this._name, this.data);
    return "flushed";
  }

  clear(): void {
    for (const k of Object.keys(this.data)) delete this.data[k];
    this.flush();
  }
}
