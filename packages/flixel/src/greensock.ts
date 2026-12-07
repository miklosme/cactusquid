// Faithful deterministic implementation of GreenSock `TweenLite` and easing functions
// (`Quad`, `Linear`) used by Hot Throttle. Driven by `FlxHost` on each fixed frame step
// so headless tests are 100% deterministic.

export type EaseFn = (t: number, b: number, c: number, d: number) => number;

export const Quad = {
  easeIn(t: number, b: number, c: number, d: number): number {
    const x = t / d;
    return c * x * x + b;
  },
  easeOut(t: number, b: number, c: number, d: number): number {
    const x = t / d;
    return -c * x * (x - 2) + b;
  },
  easeInOut(t: number, b: number, c: number, d: number): number {
    let x = t / (d * 0.5);
    if (x < 1) return (c * 0.5) * x * x + b;
    x -= 1;
    return (-c * 0.5) * (x * (x - 2) - 1) + b;
  },
};

export const Linear = {
  easeNone(t: number, b: number, c: number, d: number): number {
    return (c * t) / d + b;
  },
  easeIn(t: number, b: number, c: number, d: number): number {
    return (c * t) / d + b;
  },
  easeOut(t: number, b: number, c: number, d: number): number {
    return (c * t) / d + b;
  },
  easeInOut(t: number, b: number, c: number, d: number): number {
    return (c * t) / d + b;
  },
};

const RESERVED_KEYS = new Set([
  "ease",
  "delay",
  "onComplete",
  "onCompleteParams",
  "onUpdate",
  "onUpdateParams",
  "onStart",
  "onStartParams",
  "overwrite",
]);

interface ActiveTween {
  target: any;
  duration: number;
  delay: number;
  elapsed: number;
  started: boolean;
  ease: EaseFn;
  props: { key: string; start: number; end: number }[];
  onComplete?: (...args: any[]) => void;
  onCompleteParams?: any[];
  onUpdate?: (...args: any[]) => void;
  onUpdateParams?: any[];
  onStart?: (...args: any[]) => void;
  onStartParams?: any[];
  isDelayedCall: boolean;
  cancelled: boolean;
}

export class TweenLite {
  private static active: ActiveTween[] = [];

  static reset(): void {
    TweenLite.active = [];
  }

  static to(target: any, duration: number, vars: Record<string, any>): ActiveTween {
    const props: { key: string; start: number; end: number }[] = [];
    for (const [key, val] of Object.entries(vars)) {
      if (RESERVED_KEYS.has(key)) continue;
      if (typeof val === "number") {
        props.push({ key, start: Number(target[key] ?? 0), end: val });
      }
    }
    // TweenLite default overwrite mode (AUTO): overwrite conflicting properties on same target.
    if (vars.overwrite !== 0) {
      const propNames = new Set(props.map((p) => p.key));
      for (const tw of TweenLite.active) {
        if (tw.target === target && !tw.isDelayedCall) {
          tw.props = tw.props.filter((p) => !propNames.has(p.key));
        }
      }
    }
    const tw: ActiveTween = {
      target,
      duration: Math.max(0, Number(duration)),
      delay: Math.max(0, Number(vars.delay ?? 0)),
      elapsed: 0,
      started: false,
      ease: typeof vars.ease === "function" ? vars.ease : Quad.easeOut,
      props,
      onComplete: vars.onComplete,
      onCompleteParams: vars.onCompleteParams,
      onUpdate: vars.onUpdate,
      onUpdateParams: vars.onUpdateParams,
      onStart: vars.onStart,
      onStartParams: vars.onStartParams,
      isDelayedCall: false,
      cancelled: false,
    };
    TweenLite.active.push(tw);
    return tw;
  }

  static delayedCall(delay: number, onComplete: (...args: any[]) => void, onCompleteParams?: any[]): ActiveTween {
    const tw: ActiveTween = {
      target: onComplete,
      duration: 0,
      delay: Math.max(0, Number(delay)),
      elapsed: 0,
      started: false,
      ease: Linear.easeNone,
      props: [],
      onComplete,
      onCompleteParams,
      isDelayedCall: true,
      cancelled: false,
    };
    TweenLite.active.push(tw);
    return tw;
  }

  static killTweensOf(target: any, complete = false): void {
    for (const tw of TweenLite.active) {
      if (tw.target === target) {
        if (complete && !tw.cancelled) {
          for (const p of tw.props) tw.target[p.key] = p.end;
          if (tw.onComplete) tw.onComplete(...(tw.onCompleteParams ?? []));
        }
        tw.cancelled = true;
      }
    }
    TweenLite.active = TweenLite.active.filter((t) => !t.cancelled);
  }

  static killDelayedCallsTo(fn: (...args: any[]) => void): void {
    TweenLite.killTweensOf(fn, false);
  }

  static advance(dt: number): void {
    const list = [...TweenLite.active];
    for (const tw of list) {
      if (tw.cancelled) continue;
      tw.elapsed += dt;
      if (tw.elapsed < tw.delay) continue;
      const localT = tw.elapsed - tw.delay;
      if (!tw.started) {
        tw.started = true;
        // Capture current starting values when the tween actually begins (after delay).
        for (const p of tw.props) p.start = Number(tw.target[p.key] ?? 0);
        if (tw.onStart) tw.onStart(...(tw.onStartParams ?? []));
      }
      if (tw.duration <= 0 || localT >= tw.duration) {
        for (const p of tw.props) tw.target[p.key] = p.end;
        if (tw.onUpdate) tw.onUpdate(...(tw.onUpdateParams ?? []));
        tw.cancelled = true;
        if (tw.onComplete) tw.onComplete(...(tw.onCompleteParams ?? []));
      } else {
        for (const p of tw.props) {
          tw.target[p.key] = tw.ease(localT, p.start, p.end - p.start, tw.duration);
        }
        if (tw.onUpdate) tw.onUpdate(...(tw.onUpdateParams ?? []));
      }
    }
    TweenLite.active = TweenLite.active.filter((t) => !t.cancelled);
  }
}
