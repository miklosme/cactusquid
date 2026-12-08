// Runs all browser-level verification instruments sequentially against `dist/` and fails if any fails:
//   1. `scripts/smoke.ts` (every app + 3 children per bundle)
//   2. `scripts/bundle-check.ts` (every child of Cactus Arcade and Cactus Arcade II from its launcher)
//   3. `scripts/refresh-timing-check.ts` (un-slept refresh timing & frame mix)
//   4. `scripts/hot-throttle-check.ts` (when present)
//
// Usage:
//   bun run check:browser              use existing dist/ (building it first if missing)
//   bun run check:browser --build      rebuild dist/ before running checks
//   bun run check:browser --out <dir>  write smoke + bundle-check reports into <dir>
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { ROOT } from "./build.ts";

interface CheckSpec {
  name: string;
  script: string;
  args: string[];
  optional?: boolean;
}

async function runCommand(cmd: string[]): Promise<number> {
  const proc = Bun.spawn(cmd, {
    cwd: ROOT,
    stdout: "inherit",
    stderr: "inherit",
  });
  return await proc.exited;
}

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  let forceBuild = false;
  let smokeOut: string | null = null;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--build") forceBuild = true;
    else if (args[i] === "--out") smokeOut = resolve(args[++i]!);
    else throw new Error(`Unknown flag: ${args[i]}`);
  }

  const distDir = join(ROOT, "dist");
  if (forceBuild || !existsSync(join(distDir, "index.html"))) {
    console.log("=== build ===");
    const code = await runCommand(["bun", "run", "build"]);
    if (code !== 0) {
      process.exitCode = code;
      return;
    }
  }

  const smokeArgs = ["--dist", distDir];
  if (smokeOut) smokeArgs.push("--out", smokeOut);
  const bundleArgs = ["--dist", distDir];
  if (smokeOut) bundleArgs.push("--out", smokeOut);

  const checks: CheckSpec[] = [
    { name: "smoke", script: join(ROOT, "scripts", "smoke.ts"), args: smokeArgs },
    { name: "bundle-check", script: join(ROOT, "scripts", "bundle-check.ts"), args: bundleArgs },
    { name: "refresh-timing-check", script: join(ROOT, "scripts", "refresh-timing-check.ts"), args: [] },
    { name: "hot-throttle-check", script: join(ROOT, "scripts", "hot-throttle-check.ts"), args: [], optional: true },
  ];

  const results: { name: string; status: "pass" | "fail" | "skip"; code: number }[] = [];
  for (const check of checks) {
    if (check.optional && !existsSync(check.script)) {
      console.log(`\n=== ${check.name} (skipped: script not present) ===`);
      results.push({ name: check.name, status: "skip", code: 0 });
      continue;
    }
    console.log(`\n=== ${check.name} ===`);
    const code = await runCommand(["bun", check.script, ...check.args]);
    results.push({ name: check.name, status: code === 0 ? "pass" : "fail", code });
  }

  console.log("\n=== check:browser summary ===");
  for (const r of results) {
    console.log(`  ${r.name.padEnd(22)} ${r.status.toUpperCase()}${r.status === "fail" ? ` (exit ${r.code})` : ""}`);
  }
  const failed = results.filter((r) => r.status === "fail");
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

if (import.meta.main) {
  await main();
}
