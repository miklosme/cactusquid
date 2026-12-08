#!/usr/bin/env zsh
# Fetch and build the decompiler toolchain into .tools/ (git-ignored).
#   - OpenGMK gm8decompiler (Rust, GM 8.0/8.1)  https://github.com/OpenGMK/OpenGMK
#   - GMDecompiler (Java, GM 6.x/7.0 -> .gm6/.gmk) https://github.com/ButterscotchRunner/GMDecompilerDecompiled
#   - Anaconda/mmfparser & CTFAK 2.0 (read-only MMF2 format references)
#   - a private Rust toolchain (rustup, 1.77 as pinned by OpenGMK) and Temurin JDK 21
# Re-running is safe; finished steps are skipped.
set -euo pipefail

ROOT=${0:A:h:h}
TOOLS=$ROOT/.tools
mkdir -p -- "$TOOLS"
cd -- "$TOOLS"

OPENGMK_REV=f65189f4c834c1d5a8b96d899b01eb8b723af211
GMDEC_REV=92a646dd22123d8472645ff0d7073b8684b27b4d
ANACONDA_REV=9b00bb4227cc3ddd6f7baefe06120368bd7226e9
CTFAK_REV=f38ba7951f5fa9d714dc5d97772882ea6aa61717

export RUSTUP_HOME=$TOOLS/rustup CARGO_HOME=$TOOLS/cargo
export PATH=$CARGO_HOME/bin:$PATH

if [[ ! -x $CARGO_HOME/bin/cargo ]]; then
  curl -sSf https://static.rust-lang.org/rustup/dist/x86_64-unknown-linux-gnu/rustup-init -o rustup-init
  chmod +x rustup-init
  ./rustup-init -y --no-modify-path --profile minimal --default-toolchain 1.77
  rm -f rustup-init
fi

if [[ ! -d OpenGMK ]]; then
  git clone https://github.com/OpenGMK/OpenGMK.git
fi
git -C OpenGMK checkout -q $OPENGMK_REV
if [[ ! -x OpenGMK/target/release/gm8decompiler ]]; then
  (cd OpenGMK && cargo build --release -p gm8decompiler)
fi

if [[ ! -x jdk/bin/java ]]; then
  curl -sSL -o jdk.tar.gz "https://api.adoptium.net/v3/binary/latest/21/ga/linux/x64/jdk/hotspot/normal/eclipse"
  mkdir -p jdk
  tar -xzf jdk.tar.gz -C jdk --strip-components=1
  rm -f jdk.tar.gz
fi

if [[ ! -d GMDecompilerDecompiled ]]; then
  git clone https://github.com/ButterscotchRunner/GMDecompilerDecompiled.git
fi
git -C GMDecompilerDecompiled checkout -q $GMDEC_REV
if [[ ! -f gmdecompiler-classes/GmDecompilerHeadless.class ]]; then
  mkdir -p gmdecompiler-classes
  jdk/bin/javac -nowarn -d gmdecompiler-classes -cp GMDecompilerDecompiled/src/main/java \
    GMDecompilerDecompiled/src/main/java/*.java "$ROOT/scripts/java/GmDecompilerHeadless.java"
  cp GMDecompilerDecompiled/src/main/resources/default.ico gmdecompiler-classes/
fi

# LateralGM (only used to check that generated project files load)
if [[ ! -f lateralgm/lateralgm.jar ]]; then
  mkdir -p lateralgm
  curl -sSL -o lateralgm/lateralgm.jar https://github.com/IsmAvatar/LateralGM/releases/download/v1.8.234/lateralgm.jar
fi
if [[ ! -f lgm-validate/LgmValidate.class ]]; then
  mkdir -p lgm-validate
  jdk/bin/javac -nowarn -d lgm-validate -cp lateralgm/lateralgm.jar "$ROOT/scripts/java/LgmValidate.java"
fi

# MMF2 format references (read-only; never executed)
# Note: matpow2/anaconda is no longer public on GitHub; fnmwolf/Anaconda is the active mirror/fork.
if [[ ! -d anaconda ]]; then
  git clone https://github.com/fnmwolf/Anaconda.git anaconda
fi
git -C anaconda checkout -q $ANACONDA_REV

if [[ ! -d CTFAK2.0 ]]; then
  git clone https://github.com/CTFAK/CTFAK2.0.git CTFAK2.0
fi
git -C CTFAK2.0 checkout -q $CTFAK_REV

print "tools ready in $TOOLS"
