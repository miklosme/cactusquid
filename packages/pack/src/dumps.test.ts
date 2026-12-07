import { expect, test } from "bun:test";
import { join } from "node:path";
import { parse } from "@cactusquid/gml";
import { findDumps, readCode } from "./index.ts";

const decompiled = join(import.meta.dir, "../../../decompiled");

test("every piece of GML in decompiled/ parses", () => {
  const failures: string[] = [];
  let blocks = 0;
  const dumps = findDumps(decompiled);
  for (const dump of dumps) {
    for (const block of readCode(dump).blocks) {
      blocks++;
      try {
        parse(block.code);
      } catch (error) {
        failures.push(`${dump}: ${block.where}: ${(error as Error).message}`);
      }
    }
  }
  expect(dumps.length).toBeGreaterThan(70);
  expect(blocks).toBeGreaterThan(13000);
  expect(failures).toEqual([]);
});
