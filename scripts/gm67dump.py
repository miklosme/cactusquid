#!/usr/bin/env python3
"""Dump a Game Maker 6.x / 7.0 Windows executable into readable files.

Reads the .exe purely as data (never executes it). Output:
  game.json              settings, game info, room order, constants, include list
  game_info.rtf          the in-game help text (F1)
  scripts/<name>.gml     scripts as plain GML
  objects/<name>.gml     every event of the object, drag&drop actions rendered as GML-ish code
  objects/<name>.json    object properties + raw action data
  rooms/<name>.json      room settings, backgrounds, views, instances, tiles
  rooms/<name>.gml       room creation code + per-instance creation code
  timelines/<name>.gml / .json
  sprites/<name>/<n>.png + sprites/<name>.json
  backgrounds/<name>.png + .json
  sounds/<name><ext> + sounds/<name>.json
  fonts/<name>.json (+ .png atlas when it can be decoded)
  paths/<name>.json
  included/<file>        files bundled into the exe (GM6) / included files (GM7)
  extensions/...         extension package files (GM7)

Format knowledge comes from GMDecompiler by Clam
(https://github.com/ButterscotchRunner/GMDecompilerDecompiled) plus the GM8
layout in OpenGMK's gm8exe crate.

Usage: python3 -I gm67dump.py GAME.exe OUTDIR
"""

import json
import os
import re
import struct
import sys
import zlib

GM_MAGIC = 1234321


# --------------------------------------------------------------------------- helpers

def perm_table_gm7(seed):
    t = list(range(256))
    a = 6 + seed % 250
    b = seed // 250
    for i in range(1, 10001):
        j = 1 + (i * a + b) % 254
        t[j], t[j + 1] = t[j + 1], t[j]
    inv = [0] * 256
    for i in range(1, 256):
        inv[t[i]] = i
    return inv


def text(b):
    return b.decode("cp1252", errors="replace")


def write_png(path, w, h, rgba):
    def chunk(tag, data):
        c = struct.pack(">I", len(data)) + tag + data
        return c + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)

    stride = w * 4
    raw = b"".join(b"\x00" + rgba[y * stride:(y + 1) * stride] for y in range(h))
    data = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
    data += chunk(b"IDAT", zlib.compress(raw, 9)) + chunk(b"IEND", b"")
    with open(path, "wb") as f:
        f.write(data)


def bgra_to_rgba(buf, w, h):
    n = w * h * 4
    buf = buf[:n].ljust(n, b"\x00")
    out = bytearray(buf)
    out[0::4] = buf[2::4]
    out[2::4] = buf[0::4]
    return bytes(out)


_SAFE = re.compile(r"[^A-Za-z0-9_.\-]+")


class Names:
    """Turns asset names into unique, filesystem-safe file stems."""

    def __init__(self):
        self.used = set()

    def __call__(self, name, idx):
        base = _SAFE.sub("_", name).strip("._") or f"unnamed_{idx}"
        stem = base
        n = 2
        while stem.lower() in self.used:
            stem = f"{base}__{n}"
            n += 1
        self.used.add(stem.lower())
        return stem


class R:
    def __init__(self, data, pos=0):
        self.d = data
        self.p = pos

    def i32(self):
        v = struct.unpack_from("<i", self.d, self.p)[0]
        self.p += 4
        return v

    def u32(self):
        v = struct.unpack_from("<I", self.d, self.p)[0]
        self.p += 4
        return v

    def f64(self):
        v = struct.unpack_from("<d", self.d, self.p)[0]
        self.p += 8
        return v

    def bool(self):
        return self.i32() != 0

    def raw(self, n):
        if n < 0 or self.p + n > len(self.d):
            raise EOFError(f"read of {n} bytes at {self.p} past end ({len(self.d)})")
        v = self.d[self.p:self.p + n]
        self.p += n
        return v

    def chunk(self):
        return self.raw(self.i32())

    def str(self):
        return text(self.chunk())

    def ints(self, n):
        return [self.i32() for _ in range(n)]

    def skip(self, n):
        self.raw(n)


# --------------------------------------------------------------------------- container decoding

def decrypt_stream(data, start, seed, use_offset):
    """Decrypt data[start+1:] with the GM6/7 substitution table; first byte stays as is."""
    inv = perm_table_gm7(seed)
    out = bytearray(data[start:])
    if use_offset:
        for i in range(1, len(out)):
            out[i] = (inv[out[i]] - (start + i)) & 0xFF
    else:
        tbl = bytes(inv)
        out[1:] = bytes(out[1:]).translate(tbl)
    return bytes(out)


def find_header(exe):
    """Return (offset, version) of the 1234321 magic used by GM5/6/7 runners."""
    candidates = [(1980000, 700), (800000, 600), (1600000, 600), (700000, 600), (1420000, 600), (0, 600),
                  (1500000, 530)]
    for off, _ in candidates:
        if off + 8 <= len(exe):
            magic, ver = struct.unpack_from("<II", exe, off)
            if magic == GM_MAGIC:
                return off, ver
    # generic scan (rare custom runners)
    m = struct.pack("<I", GM_MAGIC)
    i = exe.find(m)
    while i != -1:
        ver = struct.unpack_from("<I", exe, i + 4)[0]
        if ver in (600, 700, 800, 810):
            return i, ver
        i = exe.find(m, i + 1)
    if len(exe) > 1500004 and struct.unpack_from("<I", exe, 1500000)[0] == 1230500:
        return 1500000, 500
    return None, None


# --------------------------------------------------------------------------- asset readers

def read_actions(r):
    ver = r.i32()
    acts = []
    for _ in range(r.i32()):
        a = {}
        (a["version"], a["lib_id"], a["id"], a["kind"], a["can_be_relative"], a["is_question"],
         a["applies_to_something"], a["exec_type"]) = r.ints(8)
        a["function"] = r.str()
        a["code"] = r.str()
        a["arg_count"] = r.i32()
        a["arg_kinds"] = r.ints(r.i32())
        a["applies_to"] = r.i32()
        a["relative"] = r.i32()
        a["args"] = [r.str() for _ in range(r.i32())]
        a["not"] = r.i32()
        acts.append(a)
    return acts


def read_list(r, fn):
    r.i32()  # chunk version
    out = []
    for i in range(r.i32()):
        if not r.bool():
            out.append(None)
            continue
        name = r.str()
        try:
            item = fn(r)
        except Exception as e:
            raise RuntimeError(f"{fn.__name__} #{i} '{name}' at {r.p}: {e}") from e
        item["name"] = name
        item["index"] = i
        out.append(item)
    return out


def read_image(r):
    r.skip(8)
    w, h = r.i32(), r.i32()
    blob = r.chunk()
    return {"width": w, "height": h, "rgba": bgra_to_rgba(zlib.decompress(blob), w, h) if w * h else b""}


def read_sound(r):
    s = {}
    s["version"], s["kind"] = r.ints(2)
    s["extension"] = r.str()
    s["filename"] = r.str()
    s["data"] = r.chunk() if r.bool() else None
    s["effects"] = r.i32()
    s["volume"] = r.f64()
    s["pan"] = r.f64()
    s["preload"] = r.bool()
    return s


def read_sprite(r):
    s = {}
    keys = ["version", "width", "height", "bbox_left", "bbox_right", "bbox_bottom", "bbox_top",
            "transparent", "smooth_edges", "preload", "bbox_mode", "precise_collision", "origin_x", "origin_y"]
    s.update(zip(keys, r.ints(14)))
    s["frames"] = [read_image(r) for _ in range(r.i32())]
    return s


def read_background(r):
    b = {}
    b.update(zip(["version", "width", "height", "transparent", "smooth_edges", "preload"], r.ints(6)))
    b["image"] = read_image(r) if r.bool() else None
    return b


def read_path(r):
    p = {}
    p.update(zip(["version", "kind", "closed", "precision"], r.ints(4)))
    p["points"] = [{"x": r.f64(), "y": r.f64(), "speed": r.f64()} for _ in range(r.i32())]
    return p


SCRIPT_TABLE = None


def read_script(r):
    global SCRIPT_TABLE
    if SCRIPT_TABLE is None:
        SCRIPT_TABLE = bytes(perm_table_gm7(12345))
    s = {"version": r.i32()}
    code = zlib.decompress(r.chunk()).translate(SCRIPT_TABLE)
    s["code"] = text(code[4:])
    return s


def read_font(r):
    f = {"version": r.i32(), "font_name": r.str()}
    f["size"], f["bold"], f["italic"], f["range_start"], f["range_end"] = r.ints(5)
    glyphs = r.ints(256 * 6)
    f["glyphs"] = [dict(zip(["x", "y", "w", "h", "advance", "offset"], glyphs[i * 6:i * 6 + 6]))
                   for i in range(256)]
    f["atlas_width"], f["atlas_height"] = r.ints(2)
    f["atlas"] = r.chunk()
    return f


def read_timeline(r):
    t = {"version": r.i32()}
    t["moments"] = []
    for _ in range(r.i32()):
        step = r.i32()
        t["moments"].append({"step": step, "actions": read_actions(r)})
    return t


def read_object(r):
    o = {}
    keys = ["version", "sprite", "solid", "visible", "depth", "persistent", "parent", "mask", "max_event_type"]
    o.update(zip(keys, r.ints(9)))
    events = []
    for etype in range(o["max_event_type"] + 1):
        while True:
            sub = r.i32()
            if sub == -1:
                break
            events.append({"type": etype, "subtype": sub, "actions": read_actions(r)})
    o["events"] = events
    return o


def read_room(r):
    m = {"version": r.i32(), "caption": r.str()}
    m["width"], m["height"], m["speed"], m["persistent"], m["bg_color"], m["draw_bg_color"] = r.ints(6)
    m["creation_code"] = r.str()
    bk = ["visible", "foreground", "background", "x", "y", "tile_h", "tile_v", "hspeed", "vspeed", "stretch"]
    m["backgrounds"] = [dict(zip(bk, r.ints(10))) for _ in range(r.i32())]
    m["enable_views"] = r.bool()
    vk = ["visible", "view_x", "view_y", "view_w", "view_h", "port_x", "port_y", "port_w", "port_h",
          "hborder", "vborder", "hspeed", "vspeed", "follow"]
    m["views"] = [dict(zip(vk, r.ints(14))) for _ in range(r.i32())]
    insts = []
    for _ in range(r.i32()):
        i = dict(zip(["x", "y", "object", "id"], r.ints(4)))
        i["creation_code"] = r.str()
        insts.append(i)
    m["instances"] = insts
    tk = ["x", "y", "background", "tile_x", "tile_y", "width", "height", "depth", "id"]
    m["tiles"] = [dict(zip(tk, r.ints(9))) for _ in range(r.i32())]
    return m


def read_game_info(r):
    g = {}
    g["version"], g["bg_color"], g["separate_window"] = r.ints(3)
    g["caption"] = r.str()
    keys = ["left", "top", "width", "height", "show_border", "allow_resize", "stay_on_top", "pause_game"]
    g.update(zip(keys, r.ints(8)))
    g["rtf"] = text(zlib.decompress(r.chunk()))
    return g


def read_library_init(r):
    r.i32()
    return [r.str() for _ in range(r.i32())]


def read_room_order(r):
    r.i32()
    return [r.i32() for _ in range(r.i32())]


def read_assets(r, game):
    game["sounds"] = read_list(r, read_sound)
    game["sprites"] = read_list(r, read_sprite)
    game["backgrounds"] = read_list(r, read_background)
    game["paths"] = read_list(r, read_path)
    game["scripts"] = read_list(r, read_script)
    game["fonts"] = read_list(r, read_font)
    game["timelines"] = read_list(r, read_timeline)
    game["objects"] = read_list(r, read_object)
    game["rooms"] = read_list(r, read_room)


def read_settings_common(r, s):
    s["raw_ints"] = r.ints(23)
    if r.bool():
        s["loading_bar"] = [r.chunk() if r.bool() else None for _ in range(2)]
    if r.bool():
        s["loading_image"] = r.chunk()
    s["raw_ints_2"] = r.ints(3)


def parse_gm6(exe, off):
    r = R(exe, off + 8)
    game = {"gm_version": "6.x", "included": []}
    game["include_count"] = r.i32()
    game["include_remove_at_end"] = r.bool()
    game["include_dont_overwrite"] = r.bool()
    while True:
        name = r.str()
        if name == "READY":
            break
        blob = r.chunk()
        game["included"].append({"name": name, "data": None if name.lower() == "d3dx8.dll" else zlib.decompress(blob)})
    data = zlib.decompress(r.chunk())
    # Container: [1230600][g1][g2][g1 junk ints][seed][x][g2 junk ints][x][encrypted...]
    # (same garbage-padding idea as GM8.0; the payload is a plain GM7-style byte substitution)
    magic, g1, g2 = struct.unpack_from("<iii", data, 0)
    if magic != 1230600:
        raise ValueError(f"unexpected GM6 data magic {magic}")
    seed = struct.unpack_from("<i", data, 4 * (3 + g1))[0]
    start = 4 * (3 + g1 + 2 + g2 + 1)
    data = data[start:].translate(bytes(perm_table_gm7(seed)))
    hdr = data.find(struct.pack("<II", GM_MAGIC, 600), 0, 256)
    if hdr < 0:
        raise ValueError("GM6 decrypted header not found")
    r = R(data, hdr + 8)
    s = {}
    s["header_unknown"] = r.i32()
    game["game_id"] = r.i32()
    game["guid"] = r.raw(16).hex()
    s["raw_ints"] = r.ints(21)  # settings version + 20 flags/values
    if r.i32():  # loading bar type
        s["loading_bar"] = [r.chunk() if r.bool() else None for _ in range(2)]
    if r.bool():
        s["loading_image"] = r.chunk()
    s["raw_ints_2"] = r.ints(7)
    s["constants"] = [(r.str(), r.str()) for _ in range(r.i32())]
    game["settings"] = s
    read_assets(r, game)
    game["last_instance_id"], game["last_tile_id"] = r.ints(2)
    game["game_info"] = read_game_info(r)
    game["library_init_code"] = read_library_init(r)
    game["room_order"] = read_room_order(r)
    game["trailing_bytes"] = len(r.d) - r.p
    return game


def parse_gm7(exe, off):
    r = R(exe, off + 12)
    game = {"gm_version": "7.0", "included": []}
    s = {}
    s["raw_ints"] = r.ints(23)
    if r.bool():
        s["loading_bar"] = [r.chunk() if r.bool() else None for _ in range(2)]
    if r.bool():
        s["loading_image"] = r.chunk()
    s["raw_ints_2"] = r.ints(3)
    s["raw_ints_3"] = r.ints(4)
    s["constants"] = [(r.str(), r.str()) for _ in range(r.i32())]
    game["settings"] = s
    r.chunk()  # "D3DX8.dll"
    r.chunk()  # dll body
    data = zlib.decompress(r.chunk())
    c1, c2 = struct.unpack_from("<ii", data, 0)
    kpos = 8 + 4 * c1
    seed = struct.unpack_from("<i", data, kpos)[0]
    start = kpos + 4 + 4 * c2
    data = decrypt_stream(data, start, seed, True)
    r = R(data)
    r.skip(4)
    game["game_id"] = r.i32()
    game["guid"] = r.raw(16).hex()
    r.i32()  # extensions header
    game["extensions"] = read_extensions(r)
    read_assets(r, game)
    game["last_instance_id"], game["last_tile_id"] = r.ints(2)
    r.i32()  # include header
    incs = []
    for _ in range(r.i32()):
        inc = {"version": r.i32(), "filename": r.str(), "filepath": r.str()}
        inc["original"], inc["original_size"], inc["stored"] = r.ints(3)
        blob = r.chunk()
        if blob:
            try:
                blob = zlib.decompress(blob)
            except zlib.error:
                inc["stored_raw"] = True
        inc["data"] = blob
        inc["export_kind"] = r.i32()
        inc["export_folder"] = r.str()
        inc["overwrite"], inc["free_memory"], inc["remove_at_end"] = r.ints(3)
        incs.append(inc)
    game["included"] = [{"name": i["filename"], "data": i["data"] or None,
                         "meta": {k: v for k, v in i.items() if k != "data"}} for i in incs]
    game["game_info"] = read_game_info(r)
    game["library_init_code"] = read_library_init(r)
    game["room_order"] = read_room_order(r)
    game["trailing_bytes"] = len(r.d) - r.p
    return game


def read_extensions(r):
    exts = []
    for _ in range(r.i32()):
        e = {"version": r.i32(), "name": r.str(), "folder": r.str(), "files": []}
        for _ in range(r.i32()):
            f = {"version": r.i32(), "filename": r.str(), "kind": r.i32(), "init": r.str(), "final": r.str()}
            f["functions"] = []
            for _ in range(r.i32()):
                fn = {"version": r.i32(), "name": r.str(), "external_name": r.str(), "call_type": r.i32()}
                fn["raw"] = r.ints(20)
                f["functions"].append(fn)
            f["constants"] = []
            for _ in range(r.i32()):
                r.i32()
                f["constants"].append((r.str(), r.str()))
            e["files"].append(f)
        if e["files"]:
            raise NotImplementedError("extension packages with files are not supported yet")
        e["blob"] = b""
        exts.append(e)
    return exts


# --------------------------------------------------------------------------- rendering helpers

KEYS = {0: "nokey", 1: "anykey", 8: "backspace", 9: "tab", 13: "enter", 16: "shift", 17: "control", 18: "alt",
        19: "pause", 27: "escape", 32: "space", 33: "pageup", 34: "pagedown", 35: "end", 36: "home",
        37: "left", 38: "up", 39: "right", 40: "down", 45: "insert", 46: "delete",
        106: "multiply", 107: "add", 109: "subtract", 110: "decimal", 111: "divide"}
KEYS.update({c: chr(c) for c in range(48, 58)})
KEYS.update({c: chr(c) for c in range(65, 91)})
KEYS.update({96 + i: f"numpad{i}" for i in range(10)})
KEYS.update({112 + i: f"F{i + 1}" for i in range(12)})

MOUSE = {0: "left_button", 1: "right_button", 2: "middle_button", 3: "no_button", 4: "left_pressed",
         5: "right_pressed", 6: "middle_pressed", 7: "left_released", 8: "right_released",
         9: "middle_released", 10: "mouse_enter", 11: "mouse_leave", 50: "global_left_button",
         51: "global_right_button", 52: "global_middle_button", 53: "global_left_pressed",
         54: "global_right_pressed", 55: "global_middle_pressed", 56: "global_left_released",
         57: "global_right_released", 58: "global_middle_released", 60: "mouse_wheel_up", 61: "mouse_wheel_down"}
MOUSE.update({16 + i: f"joystick1_{n}" for i, n in enumerate(["left", "right", "up", "down"])})
MOUSE.update({21 + i: f"joystick1_button{i + 1}" for i in range(8)})
MOUSE.update({31 + i: f"joystick2_{n}" for i, n in enumerate(["left", "right", "up", "down"])})
MOUSE.update({36 + i: f"joystick2_button{i + 1}" for i in range(8)})

OTHER = {0: "outside_room", 1: "intersect_boundary", 2: "game_start", 3: "game_end", 4: "room_start",
         5: "room_end", 6: "no_more_lives", 7: "animation_end", 8: "end_of_path", 9: "no_more_health"}
OTHER.update({10 + i: f"user{i}" for i in range(16)})
OTHER.update({30 + i: f"outside_view{i}" for i in range(8)})
OTHER.update({40 + i: f"outside_view{i}" for i in range(8)})
OTHER.update({50 + i: f"boundary_view{i}" for i in range(8)})

EVENT_TYPES = ["create", "destroy", "alarm", "step", "collision", "keyboard", "mouse", "other", "draw",
               "keypress", "keyrelease", "trigger"]

RES_KIND = {5: "sprites", 6: "sounds", 7: "backgrounds", 8: "paths", 9: "scripts", 10: "objects", 11: "rooms",
            12: "fonts", 14: "timelines"}


class Ctx:
    def __init__(self, game):
        self.g = game

    def name(self, kind, idx):
        lst = self.g.get(kind) or []
        if isinstance(idx, int) and 0 <= idx < len(lst) and lst[idx]:
            return lst[idx]["name"]
        return None

    def event_name(self, etype, sub):
        base = EVENT_TYPES[etype] if etype < len(EVENT_TYPES) else f"event{etype}"
        if etype == 2:
            return f"alarm[{sub}]"
        if etype == 3:
            return {0: "step", 1: "begin_step", 2: "end_step"}.get(sub, f"step_{sub}")
        if etype == 4:
            return f"collision with {self.name('objects', sub) or sub}"
        if etype in (5, 9, 10):
            return f"{base} {KEYS.get(sub, f'vk_{sub}')}"
        if etype == 6:
            return f"mouse {MOUSE.get(sub, sub)}"
        if etype == 7:
            return f"other {OTHER.get(sub, sub)}"
        if etype in (0, 1, 8) and sub == 0:
            return base
        return f"{base} {sub}"

    def arg(self, kind, val):
        if kind == 1 or kind == 15:
            return json.dumps(val, ensure_ascii=False)
        if kind in RES_KIND:
            try:
                n = self.name(RES_KIND[kind], int(val))
            except ValueError:
                n = None
            return n if n else val
        if kind == 3:
            return {"0": "false", "1": "true"}.get(val, val)
        if kind == 13:
            try:
                c = int(val)
                return f"${c & 0xFFFFFF:06X} /*BGR*/"
            except ValueError:
                return val
        return val if val != "" else "0"

    def target(self, a):
        at = a["applies_to"]
        if at == -1 or not a["applies_to_something"]:
            return None
        if at == -2:
            return "other"
        return self.name("objects", at) or str(at)


def render_actions(ctx, actions, indent="    "):
    lines = []
    depth = 0
    pending_if = False

    def emit(s):
        for ln in s.split("\n"):
            lines.append(indent * (depth + 1) + ln if ln.strip() else "")

    for a in actions:
        kind = a["kind"]
        tgt = ctx.target(a)
        if kind == 1:
            emit("{")
            depth += 1
            pending_if = False
            continue
        if kind == 2:
            depth = max(0, depth - 1)
            emit("}")
            continue
        if kind == 3:
            emit("else")
            continue
        if kind == 4:
            emit("exit;")
            continue
        if kind == 5:
            emit(f"repeat ({a['args'][0] if a['args'] else '?'})")
            continue
        if kind == 6:
            var, val = (a["args"] + ["", ""])[:2]
            op = "+=" if a["relative"] else "="
            stmt = f"{var} {op} {val};"
            emit(f"with ({tgt}) {stmt}" if tgt else stmt)
            continue
        if kind == 7 or a["exec_type"] == 2:
            code = a["args"][0] if a["args"] else a["code"]
            header = f"// --- code action (applies to {tgt}) ---" if tgt else "// --- code action ---"
            emit(header)
            if tgt:
                emit(f"with ({tgt}) {{")
                depth += 1
            emit(code.replace("\r\n", "\n").replace("\r", "\n").rstrip())
            if tgt:
                depth -= 1
                emit("}")
            emit("// --- end code ---")
            continue
        if a["lib_id"] == 1 and a["id"] == 605:
            emit("// " + (a["args"][0] if a["args"] else ""))
            continue
        fn = a["function"] or f"action_lib{a['lib_id']}_id{a['id']}"
        args = [ctx.arg(k, v) for k, v in zip(a["arg_kinds"], a["args"][:a["arg_count"]])]
        if a["can_be_relative"]:
            args.append(f"/*relative=*/{1 if a['relative'] else 0}")
        call = f"{fn}({', '.join(str(x) for x in args)})"
        if a["is_question"]:
            stmt = f"if ({'!' if a['not'] else ''}{call})"
        else:
            stmt = call + ";"
        if tgt:
            stmt = f"with ({tgt}) {stmt}"
        if a["exec_type"] == 0 and not a["function"]:
            stmt = f"/* action lib={a['lib_id']} id={a['id']} kind={kind} args={a['args'][:a['arg_count']]} */"
        emit(stmt)
    return "\n".join(lines)


# --------------------------------------------------------------------------- writer

def jdump(path, obj):
    with open(path, "w", encoding="utf-8") as f:
        json.dump(obj, f, indent=1, ensure_ascii=False, default=lambda o: o.hex() if isinstance(o, bytes) else str(o))
        f.write("\n")


def wtext(path, s):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        f.write(s.replace("\r\n", "\n").replace("\r", "\n"))
        if not s.endswith("\n"):
            f.write("\n")


def guess_sound_ext(s):
    ext = s.get("extension") or ""
    if ext and re.fullmatch(r"\.[A-Za-z0-9]{1,5}", ext):
        return ext.lower()
    d = s.get("data") or b""
    if d[:4] == b"RIFF":
        return ".wav"
    if d[:3] == b"ID3" or d[:2] in (b"\xff\xfb", b"\xff\xf3"):
        return ".mp3"
    if d[:4] == b"MThd":
        return ".mid"
    return ".bin"


def write_dump(game, out):
    ctx = Ctx(game)
    os.makedirs(out, exist_ok=True)
    stats = {}

    def sub(name):
        p = os.path.join(out, name)
        os.makedirs(p, exist_ok=True)
        return p

    def items(kind):
        return [x for x in (game.get(kind) or []) if x]

    # sprites
    if items("sprites"):
        d = sub("sprites")
        nm = Names()
        for s in items("sprites"):
            stem = nm(s["name"], s["index"])
            fd = os.path.join(d, stem)
            os.makedirs(fd, exist_ok=True)
            for i, fr in enumerate(s["frames"]):
                if fr["width"] and fr["height"]:
                    write_png(os.path.join(fd, f"{i}.png"), fr["width"], fr["height"], fr["rgba"])
            meta = {k: v for k, v in s.items() if k != "frames"}
            meta["frame_count"] = len(s["frames"])
            meta["files"] = [f"{stem}/{i}.png" for i in range(len(s["frames"]))]
            jdump(os.path.join(d, stem + ".json"), meta)
        stats["sprites"] = len(items("sprites"))

    if items("backgrounds"):
        d = sub("backgrounds")
        nm = Names()
        for b in items("backgrounds"):
            stem = nm(b["name"], b["index"])
            img = b["image"]
            meta = {k: v for k, v in b.items() if k != "image"}
            if img and img["width"] and img["height"]:
                write_png(os.path.join(d, stem + ".png"), img["width"], img["height"], img["rgba"])
                meta["file"] = stem + ".png"
            jdump(os.path.join(d, stem + ".json"), meta)
        stats["backgrounds"] = len(items("backgrounds"))

    if items("sounds"):
        d = sub("sounds")
        nm = Names()
        for s in items("sounds"):
            stem = nm(s["name"], s["index"])
            meta = {k: v for k, v in s.items() if k != "data"}
            if s["data"]:
                data = s["data"]
                try:
                    data = zlib.decompress(data)
                    meta["stored_compressed"] = True
                except zlib.error:
                    pass
                s["data"] = data
                fn = stem + guess_sound_ext(s)
                with open(os.path.join(d, fn), "wb") as f:
                    f.write(data)
                meta["file"] = fn
            jdump(os.path.join(d, stem + ".json"), meta)
        stats["sounds"] = len(items("sounds"))

    if items("paths"):
        d = sub("paths")
        nm = Names()
        for p in items("paths"):
            jdump(os.path.join(d, nm(p["name"], p["index"]) + ".json"), p)
        stats["paths"] = len(items("paths"))

    if items("scripts"):
        d = sub("scripts")
        nm = Names()
        for s in items("scripts"):
            wtext(os.path.join(d, nm(s["name"], s["index"]) + ".gml"), s["code"])
        stats["scripts"] = len(items("scripts"))

    if items("fonts"):
        d = sub("fonts")
        nm = Names()
        for f in items("fonts"):
            stem = nm(f["name"], f["index"])
            meta = {k: v for k, v in f.items() if k != "atlas"}
            w, h, a = f["atlas_width"], f["atlas_height"], f["atlas"]
            if len(a) != w * h:
                try:
                    a = zlib.decompress(a)
                except zlib.error:
                    pass
            if w and h and len(a) == w * h:
                rgba = bytearray(w * h * 4)
                rgba[0::4] = b"\xff" * (w * h)
                rgba[1::4] = b"\xff" * (w * h)
                rgba[2::4] = b"\xff" * (w * h)
                rgba[3::4] = a
                write_png(os.path.join(d, stem + ".png"), w, h, bytes(rgba))
                meta["atlas_file"] = stem + ".png"
            jdump(os.path.join(d, stem + ".json"), meta)
        stats["fonts"] = len(items("fonts"))

    if items("timelines"):
        d = sub("timelines")
        nm = Names()
        for t in items("timelines"):
            stem = nm(t["name"], t["index"])
            parts = [f"// timeline {t['name']} (index {t['index']})"]
            for m in t["moments"]:
                parts.append(f"\n// ===== moment {m['step']} =====")
                parts.append(render_actions(ctx, m["actions"], indent=""))
            wtext(os.path.join(d, stem + ".gml"), "\n".join(parts))
            jdump(os.path.join(d, stem + ".json"), t)
        stats["timelines"] = len(items("timelines"))

    if items("objects"):
        d = sub("objects")
        nm = Names()
        for o in items("objects"):
            stem = nm(o["name"], o["index"])
            hdr = [f"// object {o['name']} (index {o['index']})",
                   f"// sprite: {ctx.name('sprites', o['sprite']) or o['sprite']}",
                   f"// mask: {ctx.name('sprites', o['mask']) or o['mask']}",
                   f"// parent: {ctx.name('objects', o['parent']) or o['parent']}",
                   f"// solid={o['solid']} visible={o['visible']} depth={o['depth']} persistent={o['persistent']}"]
            parts = ["\n".join(hdr)]
            for ev in o["events"]:
                parts.append(f"\n// ===== EVENT: {ctx.event_name(ev['type'], ev['subtype'])} "
                             f"(type={ev['type']}, subtype={ev['subtype']}) =====")
                parts.append(render_actions(ctx, ev["actions"], indent=""))
            wtext(os.path.join(d, stem + ".gml"), "\n".join(parts))
            meta = dict(o)
            meta["sprite_name"] = ctx.name("sprites", o["sprite"])
            meta["mask_name"] = ctx.name("sprites", o["mask"])
            meta["parent_name"] = ctx.name("objects", o["parent"])
            for ev in meta["events"]:
                ev["name"] = ctx.event_name(ev["type"], ev["subtype"])
            jdump(os.path.join(d, stem + ".json"), meta)
        stats["objects"] = len(items("objects"))

    if items("rooms"):
        d = sub("rooms")
        nm = Names()
        for m in items("rooms"):
            stem = nm(m["name"], m["index"])
            meta = dict(m)
            for b in meta["backgrounds"]:
                b["background_name"] = ctx.name("backgrounds", b["background"])
            for i in meta["instances"]:
                i["object_name"] = ctx.name("objects", i["object"])
            for t in meta["tiles"]:
                t["background_name"] = ctx.name("backgrounds", t["background"])
            for v in meta["views"]:
                v["follow_name"] = ctx.name("objects", v["follow"])
            jdump(os.path.join(d, stem + ".json"), meta)
            code = [f"// room {m['name']} creation code"]
            code.append(m["creation_code"] or "// (none)")
            for i in m["instances"]:
                if i["creation_code"].strip():
                    code.append(f"\n// instance {i['id']} ({i['object_name']} at {i['x']},{i['y']}) creation code")
                    code.append(i["creation_code"])
            wtext(os.path.join(d, stem + ".gml"), "\n".join(code))
        stats["rooms"] = len(items("rooms"))

    incs = [i for i in game.get("included", []) if i.get("data")]
    if incs:
        d = sub("included")
        for i in incs:
            fn = _SAFE.sub("_", os.path.basename(i["name"].replace("\\", "/"))) or "unnamed"
            with open(os.path.join(d, fn), "wb") as f:
                f.write(i["data"])
        stats["included_files"] = len(incs)

    for e in game.get("extensions") or []:
        d = sub("extensions")
        stem = _SAFE.sub("_", e["name"]) or "ext"
        with open(os.path.join(d, stem + ".bin"), "wb") as f:
            f.write(e["blob"])
        jdump(os.path.join(d, stem + ".json"), {k: v for k, v in e.items() if k != "blob"})

    gi = game.get("game_info") or {}
    if gi.get("rtf"):
        wtext(os.path.join(out, "game_info.rtf"), gi["rtf"])
    if game.get("library_init_code"):
        d = sub("library_init")
        for n, c in enumerate(game["library_init_code"]):
            wtext(os.path.join(d, f"{n}.gml"), c)

    summary = {
        "gm_version": game["gm_version"],
        "game_id": game.get("game_id"),
        "trailing_bytes_after_parse": game.get("trailing_bytes"),
        "settings": {k: v for k, v in game.get("settings", {}).items() if k not in ("loading_bar", "loading_image")},
        "game_info": {k: v for k, v in gi.items() if k != "rtf"},
        "room_order": [{"index": i, "name": ctx.name("rooms", i)} for i in game.get("room_order", [])],
        "included_files": [{"name": i["name"], **({"meta": i["meta"]} if "meta" in i else {}),
                            "extracted": bool(i.get("data"))} for i in game.get("included", [])],
        "extensions": [e["name"] for e in game.get("extensions") or []],
        "counts": stats,
        "resources": {k: [{"index": x["index"], "name": x["name"]} for x in items(k)]
                      for k in ["sprites", "sounds", "backgrounds", "paths", "scripts", "fonts", "timelines",
                                "objects", "rooms"]},
    }
    jdump(os.path.join(out, "game.json"), summary)
    return stats


def detect(exe):
    """Classify an exe by signatures. Returns (engine, detail)."""
    off, ver = find_header(exe)
    if off is not None:
        if ver == 700:
            return "gm7", f"Game Maker 7.0 (gamedata magic at {off})"
        if ver == 600:
            return "gm6", f"Game Maker 6.x (gamedata magic at {off})"
        if ver == 500:
            return "gm5", f"Game Maker 5.x (magic 1230500 at {off})"
        if ver in (800, 810):
            return "gm8", f"Game Maker 8.x (magic at {off}, version {ver})"
    if b"PAME" in exe or b"mmfs2" in exe or b"cncs232" in exe:
        return "mmf", "Clickteam Multimedia Fusion / The Games Factory runtime (PAME/mmfs2 signatures)"
    if b"YoYo" in exe and (b"data.win" in exe or b"GameMaker" in exe):
        return "gms", "GameMaker: Studio runner"
    if b"Game Maker" in exe or b"GameMaker" in exe:
        return "gm8?", "Game Maker runner strings, layout not GM5-7; try GM8Decompiler"
    return "unknown", "no known engine signature"


def main():
    if len(sys.argv) == 3 and sys.argv[1] == "--detect":
        with open(sys.argv[2], "rb") as f:
            eng, detail = detect(f.read())
        print(f"{eng}\t{detail}")
        return
    if len(sys.argv) != 3:
        print(__doc__)
        sys.exit(2)
    exe_path, out = sys.argv[1], sys.argv[2]
    with open(exe_path, "rb") as f:
        exe = f.read()
    off, ver = find_header(exe)
    if off is None:
        print("NOT_GM67: no Game Maker 5/6/7 header found", file=sys.stderr)
        sys.exit(3)
    print(f"header at {off}, version {ver}")
    if ver == 700:
        game = parse_gm7(exe, off)
    elif ver == 600:
        game = parse_gm6(exe, off)
    else:
        print(f"UNSUPPORTED: version {ver} at {off}", file=sys.stderr)
        sys.exit(4)
    stats = write_dump(game, out)
    print("OK", game["gm_version"], json.dumps(stats))


if __name__ == "__main__":
    main()
