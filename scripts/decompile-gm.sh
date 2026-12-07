#!/usr/bin/env zsh
# Decompile the Game Maker game(s) in one vendor folder.
#
#   scripts/decompile-gm.sh vendor/<folder>
#
# Writes decompiled/<folder>/ :
#   status.json            engine / tool / status per exe (read by scripts/make-report.py)
#   decompile.log          full tool output
#   project/<exe>.gm6|.gmk project file for the GM 6/7 IDE (GMDecompiler)   [GM6/GM7]
#   project/<exe>.gmk|.gm81 project file (OpenGMK gm8decompiler)            [GM8.x]
#   dump/                  readable dump: scripts/objects/rooms as GML+JSON, PNG sprites,
#                          sounds, included files (scripts/gm67dump.py)          [GM6/GM7]
# A folder holding several game exes (or a .zip of them) gets one sub-folder per exe:
#   decompiled/<folder>/<exe-stem>/{project,dump,...}
#
# Game files are untrusted: they are only read as data, never executed. Nothing in
# vendor/ is modified; tools that write next to their input get a scratch copy.
#
# Tools (see scripts/setup-tools.sh): .tools/OpenGMK (gm8decompiler), .tools/jdk +
# .tools/gmdecompiler-classes (GMDecompiler), python3.

set -euo pipefail

if (( $# != 1 )); then
  print -u2 "usage: $0 vendor/<game-folder>"
  exit 2
fi

ROOT=${0:A:h:h}
TOOLS=$ROOT/.tools
DUMP=$ROOT/scripts/gm67dump.py
GM8DEC=$TOOLS/OpenGMK/target/release/gm8decompiler
JAVA=$TOOLS/jdk/bin/java
GMDEC_CP=$TOOLS/gmdecompiler-classes
LGM_CP=$TOOLS/lateralgm/lateralgm.jar:$TOOLS/lgm-validate

# Load a project file with LateralGM's reader; prints "LGM_OK <counts>" on success.
lgm_validate() {
  [[ -f $TOOLS/lateralgm/lateralgm.jar && -d $TOOLS/lgm-validate ]] || { print "lgm-validate: not installed"; return 0 }
  mkdir -p -- "$work/javahome"
  timeout 300 "$JAVA" -Duser.home="$work/javahome" -Djava.awt.headless=true -cp "$LGM_CP" LgmValidate "$1" 2>&1 \
    | grep -E '^(LGM_OK|Exception)' | head -1 || true
}

src=${1:A}
[[ -d $src ]] || { print -u2 "not a directory: $src"; exit 2 }
folder=${src:t}
out=$ROOT/decompiled/$folder

work=$(mktemp -d "${TMPDIR:-/tmp}/decompile-gm.XXXXXX")
cleanup() { rm -rf -- "${work:?}" }
trap cleanup EXIT

rm -rf -- "${out:?}"
mkdir -p -- "$out"
log=$out/decompile.log
: > "$log"

# ---------------------------------------------------------------- collect game exes
typeset -a exes
exes=( "$src"/**/*.(exe|EXE|Exe)(N.) )

# Bundles shipped as .zip: unpack to scratch (never into vendor/) and use the exes inside.
if (( ${#exes} == 0 )); then
  typeset -a zips
  zips=( "$src"/**/*.(zip|ZIP)(N.) )
  for z in $zips; do
    if ! unzip -tq -- "$z" >>"$log" 2>&1; then
      print -- "zip failed integrity test (incomplete download?): ${z:t}" | tee -a "$log"
      continue
    fi
    zdir=$work/unzipped/${z:t:r}
    mkdir -p -- "$zdir"
    unzip -q -o -d "$zdir" -- "$z" >>"$log" 2>&1
  done
  exes=( "$work"/unzipped/**/*.(exe|EXE|Exe)(N.) )
fi

typeset -a statuses

json_str() { python3 -I -c 'import json,sys; print(json.dumps(sys.argv[1]))' "$1" }

record() {  # exe engine detail tool status notes
  statuses+=( "{\"exe\": $(json_str "$1"), \"engine\": $(json_str "$2"), \"detail\": $(json_str "$3"), \"tool\": $(json_str "$4"), \"status\": $(json_str "$5"), \"notes\": $(json_str "$6")}" )
}

if (( ${#exes} == 0 )); then
  typeset -a others
  others=( "$src"/**/*(N.) )
  kind="no-exe"
  for f in $others; do
    case ${f:e:l} in
      swf) kind="flash" ;;
      zip) [[ $kind == no-exe ]] && kind="zip-incomplete" ;;
    esac
  done
  st=skipped
  [[ $kind == flash ]] && st=not-GM
  record "" "$kind" "no Windows executable found" "" "$st" "files: ${(j:, :)${(@)others##*/}}"
fi

multi=0
(( ${#exes} > 1 )) && multi=1

for exe in $exes; do
  stem=${exe:t:r}
  dest=$out
  (( multi )) && dest=$out/${stem//[^A-Za-z0-9_.-]/_}
  mkdir -p -- "$dest"
  rel=${exe#$src/}
  [[ $exe == $work/* ]] && rel="(zip) ${exe#$work/unzipped/}"

  det=$(python3 -I "$DUMP" --detect "$exe")
  engine=${det%%$'\t'*}
  detail=${det#*$'\t'}
  print -- "== $rel: $engine ($detail)" | tee -a "$log"

  case $engine in
    gm6|gm7)
      notes=()
      st=ok
      # 1) readable dump
      if python3 -I "$DUMP" "$exe" "$dest/dump" >>"$log" 2>&1; then
        :
      else
        st=partial; notes+=( "gm67dump failed (see decompile.log)" )
      fi
      # 2) project file via GMDecompiler, on a scratch copy (it writes next to its input)
      jdir=$work/java/$stem
      mkdir -p -- "$jdir" "$work/javahome"
      cp -- "$exe" "$jdir/"
      if timeout 600 "$JAVA" -Duser.home="$work/javahome" -Djava.awt.headless=true \
          -cp "$GMDEC_CP" GmDecompilerHeadless "$jdir/${exe:t}" >>"$log" 2>&1; then
        mkdir -p -- "$dest/project"
        typeset -a proj
        proj=( "$jdir"/*.(gm6|gmk)(N.) )
        if (( ${#proj} )); then
          mv -- $proj "$dest/project/"
          for pf in "$dest"/project/*.(gm6|gmk)(N.); do
            v=$(lgm_validate "$pf")
            print -- "LateralGM check ${pf:t}: $v" >>"$log"
            if [[ $v == LGM_OK* ]]; then
              notes+=( "${pf:e} loads in LateralGM" )
            elif [[ $v != *"not installed"* ]]; then
              st=partial; notes+=( "LateralGM could not load ${pf:t}: $v" )
            fi
          done
        else
          st=partial; notes+=( "GMDecompiler produced no project file" )
        fi
      else
        [[ $st == ok ]] && st=partial
        notes+=( "GMDecompiler failed (see decompile.log)" )
      fi
      if [[ ! -d $dest/dump ]] && [[ ! -d $dest/project ]]; then st=failed; fi
      record "$rel" "$engine" "$detail" "gm67dump.py + GMDecompiler" "$st" "${(j:; :)notes}"
      ;;
    gm8|gm8\?)
      gdir=$work/gm8/$stem
      mkdir -p -- "$gdir"
      if "$GM8DEC" "$exe" -o "$gdir/$stem.gmk" >>"$log" 2>&1 </dev/null; then
        mkdir -p -- "$dest/project"
        mv -- "$gdir"/* "$dest/project/"
        record "$rel" "gm8" "$detail" "OpenGMK gm8decompiler" "partial" \
          "project file only; no readable dump for GM8 yet (open in GameMaker 8.x or LateralGM)"
      else
        record "$rel" "$engine" "$detail" "OpenGMK gm8decompiler" "failed" "gm8decompiler could not parse it"
      fi
      ;;
    gm5)
      record "$rel" "$engine" "$detail" "" "failed" "GM5 exes are not supported by the bundled tools"
      ;;
    mmf)
      record "$rel" "$engine" "$detail" "" "not-GM" \
        "Clickteam Fusion game, left alone; CTFAK 2.0 (github.com/CTFAK/CTFAK2.0, .NET) is the usual tool if a decompile is wanted"
      ;;
    *)
      record "$rel" "$engine" "$detail" "" "not-GM" "not a Game Maker executable; left alone"
      ;;
  esac
done

print -r -- "[${(j:, :)statuses}]" | python3 -I -c 'import json,sys; d=json.load(sys.stdin); json.dump(d, open(sys.argv[1],"w"), indent=1); print(json.dumps(d, indent=1))' "$out/status.json"
