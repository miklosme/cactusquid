import type { StoragePort } from "@cactusquid/runner";

const FS_PREFIX = "cactusquid:fs:";
const CHILD_PREFIX = "cactusquid:child:";

/**
 * Derives a prefix-isolated storage key for a child program launched from a bundle.
 * Uses a distinct top-level namespace (`cactusquid:child:`) with URI-encoded segments so child
 * entries can never start with the parent's `cactusquid:fs:<parent>:` prefix or collide across
 * sibling children, deduplicated packs (`../<game>/`), or nested launches.
 */
export function childStorageKey(parentKey: string, childPack: string): string {
  return `${CHILD_PREFIX}${encodeURIComponent(parentKey)}:${encodeURIComponent(childPack)}`;
}

function parseChildKey(gameId: string): { parentKey: string; childPack: string } | null {
  if (!gameId.startsWith(CHILD_PREFIX)) return null;
  const rest = gameId.slice(CHILD_PREFIX.length);
  const sep = rest.indexOf(":");
  if (sep < 0 || rest.indexOf(":", sep + 1) >= 0) return null;
  try {
    return {
      parentKey: decodeURIComponent(rest.slice(0, sep)),
      childPack: decodeURIComponent(rest.slice(sep + 1)),
    };
  } catch {
    return null;
  }
}

function legacyGameIdOf(gameId: string): string {
  const parsed = parseChildKey(gameId);
  if (!parsed) return gameId;
  return `${legacyGameIdOf(parsed.parentKey)}:${parsed.childPack}`;
}

/**
 * Detects keys written under the legacy `${parent}:${childPack}` layout when scanning a
 * `cactusquid:fs:` prefix. Real Game Maker file keys are either plain names (no `:`) or normalized
 * Windows drive paths (`C:\...`, a single `:` at index 1 followed by `\`); legacy child keys carry
 * an embedded `<pack>:` prefix before the path (e.g. `programs/adnauseam2/:C:\game\profile` or
 * `../the-design/:C:\game\_save417121.sav`).
 */
function isLegacyChildSuffix(suffix: string): boolean {
  const colon = suffix.indexOf(":");
  if (colon < 0) return false;
  if (colon === 1 && /^[A-Za-z]:\\/.test(suffix) && suffix.indexOf(":", 2) < 0) {
    return false;
  }
  return true;
}

/**
 * Per-game persistent storage backed by `localStorage`. Falls back to an in-memory map if
 * `localStorage` is unavailable or rejects a write (for instance in private browsing or when full).
 */
export class BrowserStorage implements StoragePort {
  private readonly prefix: string;
  private readonly legacyPrefix: string | null;
  private readonly isChild: boolean;
  private readonly fallback = new Map<string, string>();
  private readonly deleted = new Set<string>();
  private readonly store: Storage | null;

  static childKey(parentKey: string, childPack: string): string {
    return childStorageKey(parentKey, childPack);
  }

  constructor(gameId: string, store?: Storage | null) {
    this.isChild = parseChildKey(gameId) !== null;
    if (this.isChild) {
      this.prefix = `${gameId}:`;
      this.legacyPrefix = `${FS_PREFIX}${legacyGameIdOf(gameId)}:`;
    } else {
      this.prefix = `${FS_PREFIX}${gameId}:`;
      this.legacyPrefix = null;
    }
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
    this.migrateLegacy();
  }

  /** Migrates saves written under the legacy `${parent}:${childPack}` prefix into the isolated namespace. */
  private migrateLegacy(): void {
    if (!this.store || !this.legacyPrefix) return;
    const toMigrate: { oldKey: string; key: string; value: string }[] = [];
    try {
      for (let i = 0; i < this.store.length; i++) {
        const full = this.store.key(i);
        if (full && full.startsWith(this.legacyPrefix)) {
          const suffix = full.slice(this.legacyPrefix.length);
          if (isLegacyChildSuffix(suffix)) continue;
          const val = this.store.getItem(full);
          if (val !== null) {
            toMigrate.push({ oldKey: full, key: suffix, value: val });
          }
        }
      }
    } catch {
      return;
    }
    for (const { oldKey, key, value } of toMigrate) {
      try {
        const newKey = this.prefix + key;
        if (this.store.getItem(newKey) === null) {
          this.store.setItem(newKey, value);
        }
        this.store.removeItem(oldKey);
      } catch {
        // Leave the legacy entry intact if writing fails (e.g. quota exceeded or read-only storage);
        // get/keys/delete still consult `legacyPrefix`.
      }
    }
  }

  get(key: string): string | null {
    if (!this.isChild && isLegacyChildSuffix(key)) return null;
    if (this.deleted.has(key)) return null;
    if (this.fallback.has(key)) return this.fallback.get(key)!;
    if (this.store) {
      try {
        const val = this.store.getItem(this.prefix + key);
        if (val !== null) return val;
      } catch {
        // Fall through to legacy/memory fallback.
      }
      if (this.legacyPrefix) {
        try {
          const legacy = this.store.getItem(this.legacyPrefix + key);
          if (legacy !== null) return legacy;
        } catch {
          // Fall through.
        }
      }
    }
    return null;
  }

  set(key: string, value: string): void {
    this.deleted.delete(key);
    if (this.store) {
      try {
        this.store.setItem(this.prefix + key, value);
        this.fallback.delete(key);
        if (this.legacyPrefix) {
          try {
            this.store.removeItem(this.legacyPrefix + key);
          } catch {
            // Ignore cleanup failure for superseded legacy entry.
          }
        }
        return;
      } catch {
        // Keep the value in memory for the rest of the session.
      }
    }
    this.fallback.set(key, value);
  }

  delete(key: string): void {
    if (!this.isChild && isLegacyChildSuffix(key)) return;
    this.fallback.delete(key);
    if (this.store) {
      let failed = false;
      try {
        this.store.removeItem(this.prefix + key);
      } catch {
        failed = true;
      }
      if (this.legacyPrefix) {
        try {
          this.store.removeItem(this.legacyPrefix + key);
        } catch {
          failed = true;
        }
      }
      if (failed) this.deleted.add(key);
      else this.deleted.delete(key);
    }
  }

  keys(): string[] {
    const seen = new Set<string>(this.fallback.keys());
    if (this.store) {
      try {
        for (let i = 0; i < this.store.length; i++) {
          const full = this.store.key(i);
          if (!full) continue;
          if (full.startsWith(this.prefix)) {
            const suffix = full.slice(this.prefix.length);
            if (!this.isChild && isLegacyChildSuffix(suffix)) continue;
            if (!this.deleted.has(suffix)) seen.add(suffix);
          } else if (this.legacyPrefix && full.startsWith(this.legacyPrefix)) {
            const suffix = full.slice(this.legacyPrefix.length);
            if (isLegacyChildSuffix(suffix)) continue;
            if (!this.deleted.has(suffix)) seen.add(suffix);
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
