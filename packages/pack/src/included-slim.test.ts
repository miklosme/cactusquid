import { expect, test } from "bun:test";
import { join } from "node:path";
import { buildPack } from "./pack.ts";

const decompiled = join(import.meta.dir, "../../../decompiled");

test("buildPack omits DLL and included music bytes from includedFiles while keeping size and text files", () => {
  const sd = buildPack(join(decompiled, "seizuredome/dump"));
  const inc = sd.pack.includedFiles ?? [];
  const dll = inc.find((f) => f.name.toLowerCase() === "fmodex.dll");
  const mp3 = inc.find((f) => f.name.toLowerCase() === "mother.mp3");

  expect(dll).toBeTruthy();
  expect(dll!.content).toBeUndefined();
  expect(dll!.contentBase64).toBeUndefined();
  expect(dll!.size).toBeGreaterThan(100_000);

  expect(mp3).toBeTruthy();
  expect(mp3!.content).toBeUndefined();
  expect(mp3!.contentBase64).toBeUndefined();
  expect(mp3!.size).toBeGreaterThan(4_000_000);
  // Included music is still served once under music/.
  expect(sd.music.map((m) => m.file.toLowerCase())).toContain("mother.mp3");
  expect(sd.pack.music?.map((m) => m.file.toLowerCase())).toContain("mother.mp3");

  // Non-DLL, non-music text included files keep their content.
  const proto = buildPack(join(decompiled, "protoganda-strings/dump"));
  const names = (proto.pack.includedFiles ?? []).find((f) => f.name === "names");
  expect(names).toBeTruthy();
  expect(names!.content).toContain("Smirnov");
  expect(names!.size).toBeUndefined();
});
