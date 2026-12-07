// Minimal implementation of `flash.external.ExternalInterface` and `flash.system.Security`.

export class ExternalInterface {
  static readonly available = false;
  static call(_fn: string, ..._args: any[]): any {
    // External browser/Adult Swim JS bridge does not exist offline/standalone.
    return null;
  }
  static addCallback(_name: string, _fn: (...args: any[]) => any): void {
    // External browser/Adult Swim JS bridge does not exist offline/standalone; no-op.
  }
}

export class Security {
  static allowDomain(..._domains: string[]): void {
    // Flash sandbox security policy; no-op on the web.
  }
}
