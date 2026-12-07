// Replaces `com.adultswim.Preroll.GlobalVarContainer`.
// The Adult Swim preroll ad server (`i.cdn.turner.com`) is gone, so the preroll
// is skipped and `GlobalVarContainer.vars` starts with `prerollDone: true` and
// a benign `strDomain` string used only in dead `adultswim.com` referral URLs.

export class GlobalVarContainer {
  static vars: Record<string, any> = {
    strDomain: "cactusquid",
    prerollDone: true,
  };
}
