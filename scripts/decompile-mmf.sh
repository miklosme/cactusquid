#!/usr/bin/env bash
# Dump a Clickteam Multimedia Fusion 2 game folder into decompiled/<folder>/.
#
#   scripts/decompile-mmf.sh vendor/<folder>
#
# Writes (preserving hand-written NOTES.md if present):
#   decompiled/<folder>/game.json, objects/, frames/, images/, sounds/, fonts/
#   decompiled/<folder>/status.json    status record read by scripts/make-report.py
#   decompiled/<folder>/decompile.log  tool output
#
# Game files are untrusted: they are only read as data, never executed.
set -euo pipefail

if [[ $# -ne 1 ]]; then
  echo "usage: $0 vendor/<game-folder>" >&2
  exit 2
fi

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$(realpath "$1")"
[[ -d "$SRC" ]] || { echo "not a directory: $SRC" >&2; exit 2; }
FOLDER="$(basename "$SRC")"
OUT="$ROOT/decompiled/$FOLDER"
DUMP="$ROOT/scripts/mmf2dump.py"

mkdir -p "$OUT"
LOG="$OUT/decompile.log"
: > "$LOG"

shopt -s nullglob
EXES=("$SRC"/*.exe "$SRC"/*.EXE "$SRC"/*.Exe)
if [[ ${#EXES[@]} -ne 1 ]]; then
  echo "expected 1 .exe in $SRC, found ${#EXES[@]}" >&2
  exit 1
fi
EXE="${EXES[0]}"
REL="$(basename "$EXE")"

echo "== $REL: mmf (Clickteam Multimedia Fusion 2)" | tee -a "$LOG"
python3 -I "$DUMP" "$EXE" "$OUT" >>"$LOG" 2>&1

python3 -I - "$OUT/game.json" "$OUT/status.json" "$REL" <<'PY'
import json, sys

game_json, status_path, rel = sys.argv[1:4]
with open(game_json, encoding="utf-8") as fh:
    info = json.load(fh)
gh = info["game_header"]
undec = [c for c in info["chunks"] if not c["decoded"]]
detail = (
    f"Clickteam Multimedia Fusion 2 ({gh['magic']}, runtime {gh['runtime_version']}, "
    f"build {gh['product_build']})"
)
notes = "all chunks decoded; see NOTES.md" if not undec else f"{len(undec)} undecoded chunk(s); see NOTES.md"
status = [
    {
        "exe": rel,
        "engine": "mmf",
        "detail": detail,
        "tool": "mmf2dump.py",
        "status": "ok" if not undec else "partial",
        "notes": notes,
    }
]
with open(status_path, "w", encoding="utf-8", newline="\n") as fh:
    json.dump(status, fh, indent=1)
    fh.write("\n")
print(json.dumps(status, indent=1))
PY
