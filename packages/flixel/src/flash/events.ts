// Minimal faithful implementation of `flash.events.*`.

export class Event {
  static readonly ENTER_FRAME = "enterFrame";
  static readonly ACTIVATE = "activate";
  static readonly DEACTIVATE = "deactivate";
  static readonly SOUND_COMPLETE = "soundComplete";
  static readonly COMPLETE = "complete";
  static readonly INIT = "init";
  static readonly ADDED_TO_STAGE = "addedToStage";

  target: any = null;
  currentTarget: any = null;

  constructor(
    public type: string,
    public bubbles = false,
    public cancelable = false,
  ) {}
}

export class KeyboardEvent extends Event {
  static readonly KEY_DOWN = "keyDown";
  static readonly KEY_UP = "keyUp";

  /** Set by `updateAfterEvent()` to ask the host to redraw after this event finishes. */
  _updateAfterEventRequested = false;

  constructor(
    type: string,
    bubbles = true,
    cancelable = false,
    public charCode = 0,
    public keyCode = 0,
  ) {
    super(type, bubbles, cancelable);
  }

  /** Instructs Flash Player to render after processing of this event completes. */
  updateAfterEvent(): void {
    this._updateAfterEventRequested = true;
  }
}

export class MouseEvent extends Event {
  static readonly MOUSE_DOWN = "mouseDown";
  static readonly MOUSE_UP = "mouseUp";
  static readonly MOUSE_MOVE = "mouseMove";
  static readonly MOUSE_OUT = "mouseOut";
  static readonly MOUSE_OVER = "mouseOver";
  static readonly CLICK = "click";

  /** Set by `updateAfterEvent()` to ask the host to redraw after this event finishes. */
  _updateAfterEventRequested = false;

  constructor(
    type: string,
    bubbles = true,
    cancelable = false,
    public localX = 0,
    public localY = 0,
  ) {
    super(type, bubbles, cancelable);
  }

  /** Instructs Flash Player to render after processing of this event completes. */
  updateAfterEvent(): void {
    this._updateAfterEventRequested = true;
  }
}

export class IOErrorEvent extends Event {
  static readonly IO_ERROR = "ioError";
  constructor(type: string, bubbles = false, cancelable = false, public text = "") {
    super(type, bubbles, cancelable);
  }
}

type Listener = (event: any) => void;

export class EventDispatcher {
  private readonly _listeners = new Map<string, Listener[]>();

  addEventListener(type: string, listener: Listener, _useCapture = false, _priority = 0, _useWeakReference = false): void {
    let list = this._listeners.get(type);
    if (!list) {
      list = [];
      this._listeners.set(type, list);
    }
    if (!list.includes(listener)) list.push(listener);
  }

  removeEventListener(type: string, listener: Listener, _useCapture = false): void {
    const list = this._listeners.get(type);
    if (!list) return;
    const idx = list.indexOf(listener);
    if (idx >= 0) list.splice(idx, 1);
  }

  hasEventListener(type: string): boolean {
    const list = this._listeners.get(type);
    return !!list && list.length > 0;
  }

  dispatchEvent(event: Event): boolean {
    const list = this._listeners.get(event.type);
    if (!list || list.length === 0) return false;
    event.target = event.target ?? this;
    event.currentTarget = this;
    for (const fn of [...list]) fn(event);
    return true;
  }
}
