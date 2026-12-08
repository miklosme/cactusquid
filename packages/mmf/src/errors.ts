/** Thrown when a game uses an MMF2 feature that the runtime does not implement. */
export class NotImplemented extends Error {
  constructor(message: string) {
    super(message);
    this.name = "NotImplemented";
  }
}
