#!/usr/bin/env bash
# Decompile a SWF with JPEXS Free Flash Decompiler (FFDec), headless.
#
# Usage: scripts/decompile-swf.sh <input.swf> <output-dir>
#
# - Downloads a pinned portable Temurin JRE and FFDec release into <repo>/.tools/
#   (sha256-verified) on first run. No sudo, no system Java needed.
# - Treats the SWF as data only: nothing is executed or played.
# - Exports scripts (.as), images, shapes/morphshapes (SVG), sprites/frames/buttons
#   (SVG + PNG), sounds, fonts (TTF), texts, binaryData, symbol class map,
#   a full tag dump (swf.xml) and a header/tag summary.
# - Any embedded SWF found in binaryData is decompiled recursively into
#   <output-dir>/nested/<name>/.
# Re-running overwrites the export subfolders in <output-dir>.
set -euo pipefail

FFDEC_VERSION="26.6.0"
FFDEC_SHA256="91ca988d223ba111e0c73b70b2c4929e1d042083cae9c5be13bf605c5f5c2615"
FFDEC_URL="https://github.com/jindrapetrik/jpexs-decompiler/releases/download/version${FFDEC_VERSION}/ffdec_${FFDEC_VERSION}.zip"
JRE_NAME="jdk-21.0.13.1+2-jre"
JRE_SHA256="18f44fab9065217f3ba61d0eef8a7b5f3c3713aa7293001b0d4ac10ede3850f0"
JRE_URL="https://github.com/adoptium/temurin21-binaries/releases/download/jdk-21.0.13.1%2B2/OpenJDK21U-jre_x64_linux_hotspot_21.0.13.1_2.tar.gz"

if [[ $# -ne 2 ]]; then
  echo "Usage: $0 <input.swf> <output-dir>" >&2
  exit 1
fi

SWF="$(realpath "$1")"
OUT="$(realpath -m "$2")"
[[ -f "$SWF" ]] || { echo "No such file: $SWF" >&2; exit 1; }

REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
TOOLS="$REPO/.tools"
mkdir -p "$TOOLS"

fetch() { # url sha256 dest
  local url="$1" sum="$2" dest="$3"
  if [[ ! -f "$dest" ]]; then
    echo "Downloading $url" >&2
    curl -fL --retry 3 -o "$dest.part" "$url"
    mv "$dest.part" "$dest"
  fi
  echo "$sum  $dest" | sha256sum -c --quiet - || { echo "Checksum mismatch: $dest" >&2; rm -f "$dest"; exit 1; }
}

# --- Java (portable Temurin JRE) ---
if [[ -n "${JAVA:-}" ]]; then
  :
elif [[ -x "$TOOLS/$JRE_NAME/bin/java" ]]; then
  JAVA="$TOOLS/$JRE_NAME/bin/java"
else
  fetch "$JRE_URL" "$JRE_SHA256" "$TOOLS/jre.tar.gz"
  tar -xzf "$TOOLS/jre.tar.gz" -C "$TOOLS"
  rm -f "$TOOLS/jre.tar.gz"
  JAVA="$TOOLS/$JRE_NAME/bin/java"
fi

# --- FFDec ---
FFDEC_DIR="$TOOLS/ffdec-$FFDEC_VERSION"
if [[ ! -f "$FFDEC_DIR/ffdec-cli.jar" ]]; then
  fetch "$FFDEC_URL" "$FFDEC_SHA256" "$TOOLS/ffdec.zip"
  mkdir -p "$FFDEC_DIR"
  unzip -q -o "$TOOLS/ffdec.zip" -d "$FFDEC_DIR"
  rm -f "$TOOLS/ffdec.zip"
fi

ffdec() {
  "$JAVA" -Djava.awt.headless=true -Xmx4g -jar "$FFDEC_DIR/ffdec-cli.jar" "$@"
}

decompile() { # swf outdir
  local swf="$1" out="$2"
  mkdir -p "$out"
  echo "== Decompiling $swf -> $out" >&2
  local -a types=(script image shape morphshape sprite frame button sound font text binaryData symbolClass movie)
  local t
  for t in "${types[@]}"; do rm -rf "${out:?}/${t}s" "${out:?}/$t"; done
  rm -rf "${out:?}/png" "${out:?}/nested"

  local -a fmt=(
    -format "script:as,image:png_gif_jpeg,shape:svg,morphshape:svg,sprite:svg,frame:svg,button:svg,sound:mp3_wav_flv,font:ttf,text:plain,binaryData:raw"
  )
  # Main export (SVG for vector items)
  ffdec "${fmt[@]}" -onerror ignore \
    -export "script,image,shape,morphshape,sprite,button,sound,font,text,binaryData,symbolClass,movie" "$out" "$swf"
  # Raster previews of sprites and shapes (handy for quick browsing)
  ffdec -format "sprite:png,shape:png,frame:png,button:png" -onerror ignore -export "sprite,shape,frame,button" "$out/png" "$swf" || true
  # Full tag tree as XML (frame placement, depths, matrices, symbol links)
  ffdec -swf2xml "$swf" "$out/swf.xml" || true
  # Header + tag summary
  ffdec -header "$swf" > "$out/header.txt" 2>&1 || true
  ffdec -dumpSWF "$swf" > "$out/dumpSWF.txt" 2>&1 || true

  # Nested SWFs in binaryData
  local f magic name
  if [[ -d "$out/binaryData" ]]; then
    while IFS= read -r -d '' f; do
      magic="$(head -c 3 "$f" | tr -d '\0')"
      if [[ "$magic" == "FWS" || "$magic" == "CWS" || "$magic" == "ZWS" ]]; then
        name="$(basename "$f")"; name="${name%.*}"
        echo "Found nested SWF: $f" >&2
        cp "$f" "$out/binaryData/$name.swf" 2>/dev/null || true
        decompile "$f" "$out/nested/$name"
      fi
    done < <(find "$out/binaryData" -type f ! -name '*.swf' -print0)
  fi
}

decompile "$SWF" "$OUT"
echo "Done: $OUT" >&2
