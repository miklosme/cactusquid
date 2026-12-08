#!/usr/bin/env python3
"""Build decompiled/REPORT.md from decompiled/*/status.json and the dumps.

Usage: python3 -I scripts/make-report.py
"""
import glob
import json
import os
import re
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DEC = os.path.join(ROOT, "decompiled")
VENDOR = os.path.join(ROOT, "vendor")

FEATURES = {
    "3D (d3d_*)": r"\bd3d_\w+",
    "surfaces": r"\bsurface_\w+",
    "external DLL calls": r"\bexternal_(call|define)\b",
    "file I/O": r"\b(file_text_\w+|file_bin_\w+|ini_\w+|file_exists)\b",
    "particles": r"\b(part_\w+|effect_create_\w+)\b",
    "blend modes": r"\bdraw_set_blend_mode(_ext)?\b",
    "execute_string": r"\bexecute_(string|file)\b",
    "screen effects": r"\b(screen_redraw|screen_refresh|transition_kind|draw_getpixel|background_create_from_screen|sprite_create_from_screen)\b",
}

MUSIC_LIBS = {
    "BASS/BGM (bgm_*)": r"\bbgm_\w+\(",
    "FMOD (FMOD*/jbfmod)": r"\b(FMOD\w*|jbfmod\w*|FMODfast\w*)\(",
    "SuperSound (SS_*)": r"\bSS_\w+\(",
    "GM sound_* only": None,
}


def code_files(dump):
    for sub in ("scripts", "objects", "rooms", "timelines", "library_init"):
        yield from glob.glob(os.path.join(dump, sub, "*.gml"))


def analyse(dump):
    text = []
    for f in code_files(dump):
        with open(f, encoding="utf-8") as fh:
            text.append(fh.read())
    t = "\n".join(text)
    feats = [k for k, rx in FEATURES.items() if re.search(rx, t)]
    music = [k for k, rx in MUSIC_LIBS.items() if rx and re.search(rx, t)]
    loc = sum(1 for ln in t.splitlines() if ln.strip() and not ln.strip().startswith("//"))
    return feats, music, loc


def vendor_files(folder, zip_entries):
    vdir = os.path.join(VENDOR, folder)
    if os.path.isdir(vdir):
        files = [p for p in glob.glob(os.path.join(vdir, "**", "*"), recursive=True) if os.path.isfile(p)]
        return [os.path.basename(p) for p in files]
    return [os.path.basename(p) for p in zip_entries.get(folder, ())]


def main():
    with open(os.path.join(ROOT, "games.json"), encoding="utf-8") as fh:
        games = json.load(fh)
    zip_entries = {}
    zpath = os.path.join(ROOT, "games.zip")
    if os.path.isfile(zpath):
        with zipfile.ZipFile(zpath) as zf:
            for name in zf.namelist():
                if not name.endswith("/"):
                    top = name.split("/", 1)[0]
                    zip_entries.setdefault(top, []).append(name)
    rows = []
    counts = {}
    details = []
    for g in games:
        folder = g["folder"]
        sp = os.path.join(DEC, folder, "status.json")
        if not os.path.exists(sp):
            status = [{"exe": "", "engine": "-", "detail": "", "tool": "", "status": "pending",
                       "notes": "still downloading; run scripts/decompile-gm.sh on it once complete"
                       if folder != "hot-throttle" else "Flash .swf, handled by a separate effort"}]
            if folder == "hot-throttle":
                status[0]["engine"] = "flash"
                status[0]["status"] = "not-GM"
        else:
            with open(sp, encoding="utf-8") as fh:
                status = json.load(fh)
        multi = len(status) > 1
        vfiles = vendor_files(folder, zip_entries)
        for s in status:
            counts[s["status"]] = counts.get(s["status"], 0) + 1
            notes = [s["notes"]] if s["notes"] else []
            srcproj = [x for x in vfiles if x.endswith((".gm6", ".gmk", ".gm81"))]
            if srcproj:
                notes.append("the download also ships the original source project " + ", ".join(f"`{x}`" for x in srcproj))
            dump = os.path.join(DEC, folder, (re.sub(r"[^A-Za-z0-9_.-]", "_", os.path.splitext(os.path.basename(s["exe"]))[0]) if multi else ""), "dump")
            gj = os.path.join(dump, "game.json")
            if not os.path.exists(gj) and not multi:
                gj = os.path.join(DEC, folder, "game.json")
            summary = ""
            if os.path.exists(gj):
                with open(gj, encoding="utf-8") as fh:
                    info = json.load(fh)
                c = info["counts"]
                summary = ", ".join(f"{v} {k}" for k, v in c.items())
                if "gm_version" in info:
                    feats, music, loc = analyse(dump)
                    incs = [i["name"] for i in info.get("included_files", [])]
                    ext = [x for x in vfiles
                           if os.path.splitext(x)[1].lower() in (".mp3", ".ogg", ".mod", ".xm", ".it", ".s3m", ".wav", ".mid")]
                    details.append((g["name"], folder, info["gm_version"], summary, loc, feats, music, incs, ext))
            engine = s["engine"]
            label = {"gm6": "Game Maker 6.x", "gm7": "Game Maker 7.0", "gm8": "Game Maker 8.x", "gm5": "Game Maker 5.x",
                     "mmf": "Clickteam Multimedia Fusion 2", "flash": "Flash (.swf)"}.get(engine, engine)
            exe = f" `{s['exe']}`" if s["exe"] else ""
            rows.append(f"| {g['name']} | `{folder}`{exe} | {label} | {s['tool'] or '-'} | **{s['status']}** | "
                        f"{'; '.join(notes + ([summary] if summary else []))} |")

    out = []
    out.append("# Decompilation report\n")
    out.append("Generated by `scripts/make-report.py` from `decompiled/*/status.json`. Re-run "
               "`scripts/decompile-gm.sh vendor/<folder>` for a game, then this script, to refresh. "
               "The original files are archived in `games.zip`; unpack it first with `unzip games.zip -d vendor`.\n")
    out.append("Status counts: " + ", ".join(f"{k}: {v}" for k, v in sorted(counts.items())) + "\n")
    out.append("## Tools\n")
    out.append("- **gm67dump.py** (`scripts/gm67dump.py`, written for this project): reads GM 6.x / 7.0 executables "
               "as data and writes the readable dump (`dump/`): GML text for scripts, objects (all events; "
               "drag-and-drop actions rendered as GML-like calls), rooms, and timelines; JSON for every resource; PNG "
               "sprite frames, backgrounds, and font atlases; sound files; included files (music modules, DLLs). "
               "Format knowledge comes from GMDecompiler and from OpenGMK's gm8exe.")
    out.append("- **GMDecompiler** by Clam (decompiled sources: https://github.com/ButterscotchRunner/GMDecompilerDecompiled, "
               "rev 92a646d), run headless through `scripts/java/GmDecompilerHeadless.java` on Temurin JDK 21. "
               "It writes `project/<exe>.gm6` (GM6) or `project/<exe>.gmk` (GM7 format) for the original IDE.")
    out.append("- **LateralGM** 1.8.234 (https://github.com/IsmAvatar/LateralGM): used only to check that every "
               "generated project file loads (`scripts/java/LgmValidate.java`).")
    out.append("- **OpenGMK gm8decompiler** v2.2.0 (https://github.com/OpenGMK/OpenGMK, rev f65189f, built with Rust 1.77): "
               "supports GM 8.0/8.1 only. It rejects every game here because they are GM6/GM7. The script still "
               "uses it as a fallback for GM8 exes.")
    out.append("- **mmf2dump.py** (`scripts/mmf2dump.py`, written for this project): reads Clickteam Multimedia Fusion 2 "
               "executables (`PAME`, build 249) purely as data using Python 3 stdlib and writes `decompiled/<folder>/` "
               "(application header, objects, frames, lossless JSON + readable MMF2 event sheets, RGBA PNG image bank, "
               "original sound/font banks, and full chunk/pack inventory). Format knowledge comes from Anaconda/mmfparser and CTFAK 2.0.\n")
    out.append("## Output layout\n")
    out.append("```\ndecompiled/<folder>/\n"
               "  status.json, decompile.log\n"
               "  project/<exe>.gm6|.gmk     GM6 / GM7 project file (opens in LateralGM; GM 7/8 IDE)\n"
               "  dump/game.json             settings, room order, resource index, include list\n"
               "  dump/game_info.rtf         F1 help text\n"
               "  dump/scripts/*.gml         scripts\n"
               "  dump/objects/*.gml|.json   events per object (code + D&D as GML-like calls) and properties\n"
               "  dump/rooms/*.json|.gml     size, speed, views, backgrounds, instances, tiles; creation code\n"
               "  dump/sprites/<name>/N.png  frames (RGBA, alpha already applied) + <name>.json (origin, bbox)\n"
               "  dump/backgrounds/, dump/sounds/, dump/fonts/ (atlas PNG + glyph metrics), dump/paths/, dump/timelines/\n"
               "  dump/included/             files bundled into the exe (tracker music, DLLs)\n```\n")
    out.append("## Notes for the porting step\n")
    out.append("- Every Game Maker game here is GM 7.0 (27 games) or GM 6.x (7 games). None is GM 8.x or GameMaker: Studio, "
               "so GM8 and Studio tools (OpenGMK, UndertaleModTool) do not apply.")
    out.append("- All GML came out as plain, readable source with the original identifiers and comments; it is not bytecode "
               "(GM 6/7 stores source text). Most logic is in \"execute code\" actions and scripts. Drag-and-drop "
               "actions are rare and render as `action_*()` calls (the names of GM's built-in action functions).")
    out.append("- Many games ship a helper DLL and play tracker music (.xm/.mod/.it) through it: BASS via the `bgm_*` "
               "wrapper scripts, FMOD via `FMOD*`/`jbfmod`, or SuperSound. The music files are in `dump/included/` or "
               "loose in `vendor/<folder>/`. On the web, replace these calls with a module player such as libopenmpt "
               "or chiptune3. `downloaddll.dll` appears to be an online high-score or download helper.")
    out.append("- Colours in the dump JSON are GM BGR integers; colour args in rendered actions are shown as `$BBGGRR`.")
    out.append("- `dump/game.json` lists `trailing_bytes_after_parse`, the anti-decompiler junk padding GM appends after "
               "the room order. It does not mean data is missing.")
    out.append("- Generated project files store included files by the scratch path used during conversion. That only matters if "
               "you rebuild the exe in the IDE.\n")
    out.append("## Per-game results\n")
    out.append("| Game | Folder / exe | Engine | Tool | Status | Notes |")
    out.append("|---|---|---|---|---|---|")
    out.extend(rows)
    out.append("\n## Porting notes per game\n")
    out.append("LOC = non-comment lines of GML across scripts, objects, rooms, and timelines (scripts include "
               "bundled helper libraries such as the BGM/FMOD wrappers). Features = engine areas the code uses that "
               "need care on the web.\n")
    out.append("| Game | GM | Resources | LOC | Music library | Features | Included files | Loose audio in vendor/ |")
    out.append("|---|---|---|---|---|---|---|---|")
    for name, folder, ver, summary, loc, feats, music, incs, ext in details:
        out.append(f"| {name} | {ver} | {summary} | {loc} | {', '.join(music) or 'GM sound only'} | "
                   f"{', '.join(feats) or '-'} | {', '.join(incs) or '-'} | {', '.join(ext) or '-'} |")
    out.append("")
    with open(os.path.join(DEC, "REPORT.md"), "w", encoding="utf-8") as fh:
        fh.write("\n".join(out))
    print("wrote", os.path.join(DEC, "REPORT.md"))


if __name__ == "__main__":
    main()
