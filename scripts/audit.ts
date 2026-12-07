// Lists, for every decompiled game, what it uses that the runner does not have yet: built-in
// functions it calls, and Game Maker built-in variables/constants it uses that are not implemented.
// Use it to pick the next game to port and to see what the runner needs for it.
//
//   bun run audit              one line per dump, the closest to running first
//   bun run audit <folder>     the missing names of the dumps under decompiled/<folder>
import { join, relative } from "node:path";
import { collectNames, parse } from "@cactusquid/gml";
import { findDumps, readCode } from "@cactusquid/pack";
import { builtinConstants, functions, GM_BUILTIN_VARS, globalVars, instVars } from "@cactusquid/runner";

const root = join(import.meta.dir, "..", "decompiled");

/** Prefixes of Game Maker 6/7 built-in constants, used to distinguish unimplemented constants from user variables. */
const GM_CONSTANT_PREFIX = /^(?:vk_|c_|bm_|fa_|ev_|cr_|mb_|pr_|se_|ef_|ps_|pt_|path_action_|dll_|ty_|of_|gp_|os_|browser_)/;

export interface DumpAudit {
  missingFunctions: string[];
  missingNames: string[];
  syntaxErrors: number;
}

/** Audits one decompiled dump for unimplemented Game Maker built-in functions, variables, constants and syntax errors. */
export function auditDump(dump: string): DumpAudit {
  const knownNames = new Set([...builtinConstants].map(([name]) => name));
  const code = readCode(dump);
  const scripts = new Set(code.scripts);
  const names = { called: new Set(code.actionFunctions), read: new Set<string>(), assigned: new Set(code.resources) };
  let syntaxErrors = 0;
  for (const block of code.blocks) {
    try {
      collectNames(parse(block.code), names);
    } catch {
      syntaxErrors++;
    }
  }
  const missingFunctions = [...names.called].filter((name) => !scripts.has(name) && !Object.hasOwn(functions, name)).sort();
  const missingNamesSet = new Set<string>();
  // Check any referenced Game Maker built-in variable (read or written) not yet implemented.
  for (const name of names.read) {
    if (knownNames.has(name) || Object.hasOwn(instVars, name) || Object.hasOwn(globalVars, name)) continue;
    if (GM_BUILTIN_VARS.has(name) || (!names.assigned.has(name) && GM_CONSTANT_PREFIX.test(name))) {
      missingNamesSet.add(name);
    }
  }
  for (const name of names.assigned) {
    if (knownNames.has(name) || Object.hasOwn(instVars, name) || Object.hasOwn(globalVars, name)) continue;
    if (GM_BUILTIN_VARS.has(name)) missingNamesSet.add(name);
  }
  return { missingFunctions, missingNames: [...missingNamesSet].sort(), syntaxErrors };
}

interface Row {
  dump: string;
  functions: string[];
  variables: string[];
  syntaxErrors: number;
}

if (import.meta.main) {
  const only = process.argv[2];
  const rows: Row[] = [];
  const wanted = new Map<string, number>();
  for (const dump of findDumps(only ? join(root, only) : root)) {
    const { missingFunctions, missingNames, syntaxErrors } = auditDump(dump);
    for (const name of missingFunctions) wanted.set(`${name}()`, (wanted.get(`${name}()`) ?? 0) + 1);
    for (const name of missingNames) wanted.set(name, (wanted.get(name) ?? 0) + 1);
    rows.push({ dump: relative(root, dump), functions: missingFunctions, variables: missingNames, syntaxErrors });
  }

  const size = (row: Row) => row.functions.length + row.variables.length;
  rows.sort((a, b) => size(a) - size(b) || a.dump.localeCompare(b.dump));
  console.log("functions  names  dump");
  for (const row of rows) {
    const errors = row.syntaxErrors ? `  (${row.syntaxErrors} blocks do not parse)` : "";
    console.log(`${String(row.functions.length).padStart(9)}  ${String(row.variables.length).padStart(5)}  ${row.dump}${errors}`);
    if (only) {
      console.log(`  functions: ${row.functions.join(" ") || "none"}`);
      console.log(`  names: ${row.variables.join(" ") || "none"}`);
    }
  }
  if (!only) {
    console.log("\nMost wanted (number of dumps that use them):");
    const top = [...wanted].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 50);
    console.log(top.map(([name, n]) => `${name} ${n}`).join(", "));
  }
}
