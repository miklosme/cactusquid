import type { StoragePort } from "@cactusquid/runner";

/**
 * Per-game persistent storage backed by `localStorage`. Falls back to an in-memory map if
 * `localStorage` is unavailable or rejects a write (for instance in private browsing or when full).
 */
export class BrowserStorage implements StoragePort {
  private readonly prefix: string;
  private readonly fallback = new Map<string, string>();
  private readonly store: Storage | null;

  constructor(gameId: string, store?: Storage | null) {
    this.prefix = `cactusquid:fs:${gameId}:`;
    if (store !== undefined) {
      this.store = store;
    } else {
      let s: Storage | null = null;
      try {
        s = globalThis.localStorage ?? null;
      } catch {
        s = null;
      }
      this.store = s;
    }
  }

  get(key: string): string | null {
    if (this.store) {
      try {
        const val = this.store.getItem(this.prefix + key);
        if (val !== null) return val;
      } catch {
        // Fall through to memory fallback.
      }
    }
    return this.fallback.get(key) ?? null;
  }

  set(key: string, value: string): void {
    this.fallback.set(key, value);
    if (this.store) {
      try {
        this.store.setItem(this.prefix + key, value);
      } catch {
        // Keep the value in memory for the rest of the session.
      }
    }
  }

  delete(key: string): void {
    this.fallback.delete(key);
    if (this.store) {
      try {
        this.store.removeItem(this.prefix + key);
      } catch {
        // Ignore storage errors on delete.
      }
    }
  }

  keys(): string[] {
    const seen = new Set<string>(this.fallback.keys());
    if (this.store) {
      try {
        for (let i = 0; i < this.store.length; i++) {
          const full = this.store.key(i);
          if (full && full.startsWith(this.prefix)) {
            seen.add(full.slice(this.prefix.length));
          }
        }
      } catch {
        // Return whatever is in the fallback map.
      }
    }
    return [...seen];
  }
}

/** Derives a stable per-game storage key from the pack URL. */
export function storageKeyFor(packUrl: string): string {
  try {
    if (typeof location !== "undefined") {
      return new URL(packUrl, location.href).pathname;
    }
  } catch {
    // Fall through to raw URL.
  }
  return packUrl;
}
