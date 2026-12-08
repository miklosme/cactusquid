import { bootMmf, type BootMmfOptions, type RunningMmfGame } from "@cactusquid/mmf/web";

export async function bootDungeon(opts: BootMmfOptions): Promise<RunningMmfGame> {
  return bootMmf(opts);
}
