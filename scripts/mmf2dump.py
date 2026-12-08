#!/usr/bin/env python3
"""Dump a Clickteam Multimedia Fusion 2 (MMF2) Windows executable into readable files.

Reads the .exe purely as data (never executes it). Uses Python 3 standard library only.

Output layout:
  game.json                        exe/pack/PAME metadata, application header, controls,
                                   menu, extensions, frame order, counts, chunk inventory
  icon.png                         16x16 application icon (when APPICON_16x16x8 is present)
  objects/index.json               summary list of all frame items (objects) by handle
  objects/<handle>_<name>.json     full object definition (animations, movements, values,
                                   strings, text, counters, flags, qualifiers, ext data)
  frames/<idx>_<name>.json         frame header, virtual rect, layers, palette, instances,
                                   transitions, subchunk inventory
  frames/<idx>_<name>_events.json  lossless event sheet JSON (raw IDs + decoded fields)
  frames/<idx>_<name>_events.txt   human-readable MMF2 Event List Editor listing
  images/index.json                image bank metadata (size, hotspot, action point, mode)
  images/<handle>.png              decoded RGBA PNGs with transparency applied
  sounds/index.json                sound bank metadata
  sounds/<handle>_<name>.<ext>     original sound bytes (wav, ogg, aiff, mid, mod...)
  music/index.json + files         music bank (when present)
  fonts/index.json                 font bank LogFont metadata

Format knowledge comes from reading Anaconda/mmfparser (https://github.com/fnmwolf/Anaconda)
and CTFAK 2.0 (https://github.com/CTFAK/CTFAK2.0).

Usage:
  python3 -I scripts/mmf2dump.py GAME.exe OUTDIR
"""

import hashlib
import json
import math
import os
import re
import shutil
import struct
import sys
import zlib

PACK_MAGIC = b"\x77\x77\x77\x77\x49\x87\x47\x12"
GAME_MAGIC_ANSI = b"PAME"
GAME_MAGIC_UNICODE = b"PAMU"

CHUNK_LAST = 32639
CHUNK_FRAME = 13107

CHUNK_NAMES = {
    4386: "PREVIEW",
    8738: "APPMINIHEADER",
    8739: "APPHEADER",
    8740: "APPNAME",
    8741: "APPAUTHOR",
    8742: "APPMENU",
    8743: "EXTPATH",
    8744: "EXTENSIONS",
    8745: "FRAMEITEMS",
    8746: "GLOBALEVENTS",
    8747: "FRAMEHANDLES",
    8748: "EXTDATA",
    8749: "ADDITIONAL_EXTENSION",
    8750: "APPEDITORFILENAME",
    8751: "APPTARGETFILENAME",
    8752: "APPDOC",
    8753: "OTHEREXTS",
    8754: "GLOBALVALUES",
    8755: "GLOBALSTRINGS",
    8756: "EXTENSIONS2",
    8757: "APPICON_16x16x8",
    8758: "DEMOVERSION",
    8759: "SECNUM",
    8760: "BINARYFILES",
    8761: "APPMENUIMAGES",
    8762: "ABOUTTEXT",
    8763: "COPYRIGHT",
    8764: "GLOBALVALUENAMES",
    8765: "GLOBALSTRINGNAMES",
    8766: "MVTEXTS",
    8767: "FRAMEITEMS_2",
    8768: "EXEONLY",
    8770: "PROTECTION",
    8771: "SHADERS",
    8773: "APPHEADER2",
    13107: "FRAME",
    13108: "FRAMEHEADER",
    13109: "FRAMENAME",
    13110: "FRAMEPASSWORD",
    13111: "FRAMEPALETTE",
    13112: "FRAMEITEMINSTANCES",
    13113: "FRAMEFADEINFRAME",
    13114: "FRAMEFADEOUTFRAME",
    13115: "FRAMEFADEIN",
    13116: "FRAMEFADEOUT",
    13117: "FRAMEEVENTS",
    13118: "FRAMEPLAYHEADER",
    13119: "ADDITIONAL_FRAMEITEM",
    13120: "ADDITIONAL_FRAMEITEMINSTANCE",
    13121: "FRAMELAYERS",
    13122: "FRAMEVIRTUALRECT",
    13123: "DEMOFILEPATH",
    13124: "RANDOMSEED",
    13125: "FRAMELAYEREFFECTS",
    13126: "BLURAYFRAMEOPTIONS",
    13127: "MVTTIMERBASE",
    13128: "MOSAICIMAGETABLE",
    13129: "FRAMEEFFECTS",
    13130: "FRAME_IPHONE_OPTIONS",
    17476: "OBJINFOHEADER",
    17477: "OBJINFONAME",
    17478: "OBJECTSCOMMON",
    17479: "OBJECTUNKNOWN",
    17480: "OBJECTEFFECTS",
    21845: "IMAGESOFFSETS",
    21846: "FONTSOFFSETS",
    21847: "SOUNDSOFFSETS",
    21848: "MUSICSOFFSETS",
    26214: "IMAGES",
    26215: "FONTS",
    26216: "SOUNDS",
    26217: "MUSICS",
    32639: "LAST",
}

GRAPHIC_MODES = {
    2: "16 colors",
    3: "256 colors",
    4: "16 million colors",
    6: "32768 colors",
    7: "65536 colors",
}

CONTROL_TYPES = {
    1: "Joystick 1",
    2: "Joystick 2",
    3: "Joystick 3",
    4: "Joystick 4",
    5: "Keyboard",
}

EXTENSION_BASE = 32

OBJECT_TYPES = {
    -7: "Player",
    -6: "Keyboard",
    -5: "Create",
    -4: "Timer",
    -3: "Game",
    -2: "Speaker",
    -1: "System",
    0: "QuickBackdrop",
    1: "Backdrop",
    2: "Active",
    3: "Text",
    4: "Question",
    5: "Score",
    6: "Lives",
    7: "Counter",
    8: "RTF",
    9: "SubApplication",
}

INK_EFFECTS = {
    0: "None",
    1: "Semitransparent",
    2: "Inverted",
    3: "XOR",
    4: "AND",
    5: "OR",
    6: "ReplaceTransparent",
    7: "Dwrop",
    8: "AndNot",
    9: "Add",
    10: "Monochrome",
    11: "Subtract",
    12: "NoReplace",
    13: "Shader",
    0x1000: "HWA",
}

PARENT_TYPES = {
    0: "None",
    1: "Frame",
    2: "FrameItem",
    3: "Qualifier",
}

OBSTACLE_TYPES = {
    0: "None",
    1: "Solid",
    2: "Platform",
    3: "Ladder",
    4: "Transparent",
}

COLLISION_MODES = {
    0: "Fine",
    1: "Box",
}

SHAPE_TYPES = {
    1: "Line",
    2: "Rectangle",
    3: "Ellipse",
}

FILL_TYPES = {
    0: "None",
    1: "Solid",
    2: "Gradient",
    3: "Motif",
}

GRADIENT_TYPES = {
    0: "Horizontal",
    1: "Vertical",
}

COUNTER_DISPLAY_TYPES = {
    0: "Hidden",
    1: "Numbers",
    2: "VerticalBar",
    3: "HorizontalBar",
    4: "Animation",
    5: "Text",
}

MOVEMENT_TYPES = {
    0: "Static",
    1: "Mouse",
    2: "Race",
    3: "EightDirections",
    4: "Ball",
    5: "Path",
    6: "Intelligent",
    7: "Pinball",
    8: "List",
    9: "Platform",
    10: "GoMovement",
    11: "Disappear",
    12: "Appear",
    13: "Bullet",
    14: "Extension",
}

PLATFORM_CONTROLS = {
    0: "NoJump",
    1: "WhileWalking",
    2: "Button1",
    3: "Button2",
}

ANIMATION_NAMES = [
    "Stopped",
    "Walking",
    "Running",
    "Appearing",
    "Disappearing",
    "Bouncing",
    "Shooting",
    "Jumping",
    "Falling",
    "Climbing",
    "Crouch down",
    "Stand up",
]

SINGLE_SPEED_ANIMS = {0, 3, 4, 6}

QUALIFIER_NAMES = {
    0: "Player",
    1: "Good",
    2: "Neutral",
    3: "Bad",
    4: "Enemies",
    5: "Friends",
    6: "Bullets",
    7: "Arms",
    8: "Bonus",
    9: "Collectables",
    10: "Traps",
    11: "Doors",
    12: "Keys",
    13: "Texts",
    14: "0",
    15: "1",
    16: "2",
    17: "3",
    18: "4",
    19: "5",
    20: "6",
    21: "7",
    22: "8",
    23: "9",
    24: "Generic 1",
    25: "Generic 2",
    26: "Generic 3",
    27: "Generic 4",
    28: "Generic 5",
    29: "Generic 6",
    30: "Generic 7",
    31: "Generic 8",
    32: "Generic 9",
    33: "Generic 10",
    34: "Generic 11",
    35: "Generic 12",
    36: "Generic 13",
    37: "Generic 14",
    38: "Generic 15",
    39: "Generic 16",
    40: "Generic 17",
    41: "Generic 18",
    42: "Generic 19",
    43: "Generic 20",
    44: "Generic 21",
    45: "Generic 22",
    46: "Generic 23",
    47: "Generic 24",
    48: "Generic 25",
    49: "Generic 26",
    50: "Generic 27",
    51: "Generic 28",
    52: "Generic 29",
    53: "Generic 30",
    54: "Generic 31",
    55: "Generic 32",
    56: "Generic 33",
    57: "Generic 34",
    58: "Generic 35",
    59: "Generic 36",
    60: "Generic 37",
    61: "Generic 38",
    62: "Generic 39",
    63: "Generic 40",
    64: "Generic 41",
    65: "Generic 42",
    66: "Generic 43",
    67: "Generic 44",
    68: "Generic 45",
    69: "Generic 46",
    70: "Generic 47",
    71: "Generic 48",
    72: "Generic 49",
    73: "Generic 50",
    74: "Generic 51",
    75: "Generic 52",
    76: "Generic 53",
    77: "Generic 54",
    78: "Generic 55",
    79: "Generic 56",
    80: "Generic 57",
    81: "Generic 58",
    82: "Generic 59",
    83: "Generic 60",
    84: "Generic 61",
    85: "Generic 62",
    86: "Generic 63",
    87: "Generic 64",
    88: "Generic 65",
    89: "Generic 66",
    90: "Generic 67",
    91: "Generic 68",
    92: "Generic 69",
    93: "Generic 70",
    94: "Generic 71",
    95: "Generic 72",
    96: "Generic 73",
    97: "Generic 74",
    98: "Generic 75",
    99: "Generic 76",
}

COMPARISON_OPS = {
    0: "=",
    1: "<>",
    2: "<=",
    3: "<",
    4: ">=",
    5: ">",
}

CLICK_BUTTONS = {
    0: "Left",
    1: "Middle",
    2: "Right",
}

# Bitfield definitions
APP_HEADER_FLAGS = [
    (0, "BorderMax"),
    (1, "NoHeading"),
    (2, "Panic"),
    (3, "SpeedIndependent"),
    (4, "Stretch"),
    (5, "MusicOn"),
    (6, "SoundOn"),
    (7, "MenuHidden"),
    (8, "MenuBar"),
    (9, "Maximize"),
    (10, "MultiSamples"),
    (11, "FullscreenAtStart"),
    (12, "FullscreenSwitch"),
    (13, "Protected"),
    (14, "Copyright"),
    (15, "OneFile"),
]

APP_HEADER_NEW_FLAGS = [
    (0, "SamplesOverFrames"),
    (1, "RelocFiles"),
    (2, "RunFrame"),
    (3, "SamplesWhenNotFocused"),
    (4, "NoMinimizeBox"),
    (5, "NoMaximizeBox"),
    (6, "NoThickFrame"),
    (7, "DoNotCenterFrame"),
    (8, "ScreensaverAutostop"),
    (9, "DisableClose"),
    (10, "HiddenAtStart"),
    (11, "XPVisualThemes"),
    (12, "VSync"),
    (13, "RunWhenMinimized"),
    (14, "MDI"),
    (15, "RunWhileResizing"),
]

APP_HEADER_OTHER_FLAGS = [
    (0, "DebuggerShortcuts"),
    (1, "DirectX"),
    (2, "VRAM"),
    (3, "Obsolete"),
    (4, "AutoImageFilter"),
    (5, "AutoSoundFilter"),
    (6, "AllInOne"),
    (7, "ShowDebugger"),
    (8, "Reserved1"),
    (9, "Reserved2"),
]

EXTENDED_HEADER_FLAGS = [
    (0, "KeepScreenRatio"),
    (1, "FrameTransition"),
    (2, "ResampleStretch"),
    (3, "GlobalRefresh"),
]

FRAME_HEADER_FLAGS = [
    (0, "DisplayName"),
    (1, "GrabDesktop"),
    (2, "KeepDisplay"),
    (3, "FadeIn"),
    (4, "FadeOut"),
    (5, "TotalCollisionMask"),
    (6, "Password"),
    (7, "ResizeAtStart"),
    (8, "DoNotCenter"),
    (9, "ForceLoadOnCall"),
    (10, "NoSurface"),
    (11, "Reserved_1"),
    (12, "Reserved_2"),
    (13, "RecordDemo"),
    (15, "TimedMovements"),
]

LAYER_FLAGS = [
    (0, "XCoefficient"),
    (1, "YCoefficient"),
    (2, "DoNotSaveBackground"),
    (4, "Visible"),
    (5, "WrapHorizontally"),
    (6, "WrapVertically"),
    (16, "Redraw"),
    (17, "ToHide"),
    (18, "ToShow"),
]

OBJ_HEADER_FLAGS = [
    (0, "LoadOnCall"),
    (1, "Discardable"),
    (2, "Global"),
    (3, "Reserved_1"),
]

OBJ_COMMON_FLAGS = [
    (0, "DisplayInFront"),
    (1, "Background"),
    (2, "Backsave"),
    (3, "RunBeforeFadeIn"),
    (4, "Movements"),
    (5, "Animations"),
    (6, "TabStop"),
    (7, "WindowProc"),
    (8, "Values"),
    (9, "Sprites"),
    (10, "InternalBacksave"),
    (11, "ScrollingIndependent"),
    (12, "QuickDisplay"),
    (13, "NeverKill"),
    (14, "NeverSleep"),
    (15, "ManualSleep"),
    (16, "Text"),
    (17, "DoNotCreateAtStart"),
    (18, "FakeSprite"),
    (19, "FakeCollisions"),
]

OBJ_COMMON_NEW_FLAGS = [
    (0, "DoNotSaveBackground"),
    (1, "SolidBackground"),
    (2, "CollisionBox"),
    (3, "VisibleAtStart"),
    (4, "ObstacleSolid"),
    (5, "ObstaclePlatform"),
    (6, "AutomaticRotation"),
]

OBJ_COMMON_PREFS = [
    (0, "Backsave"),
    (1, "ScrollingIndependent"),
    (2, "QuickDisplay"),
    (3, "Sleep"),
    (4, "LoadOnCall"),
    (5, "Global"),
    (6, "BackEffects"),
    (7, "Kill"),
    (8, "InkEffects"),
    (9, "Transitions"),
    (10, "FineCollisions"),
    (11, "AppletProblems"),
]

PARAGRAPH_FLAGS = [
    (0, "HorizontalCenter"),
    (1, "RightAligned"),
    (2, "VerticalCenter"),
    (3, "BottomAligned"),
    (8, "Correct"),
    (9, "Relief"),
]

SHAPE_LINE_FLAGS = [
    (0, "InverseX"),
    (1, "InverseY"),
]

IMAGE_FLAGS = [
    (0, "RLE"),
    (1, "RLEW"),
    (2, "RLET"),
    (3, "LZX"),
    (4, "Alpha"),
    (5, "ACE"),
    (6, "Mac"),
]

SOUND_FLAGS = [
    (0, "Wave"),
    (1, "MIDI"),
    (4, "LoadOnCall"),
    (5, "PlayFromDisk"),
    (6, "Loaded"),
]

EVENT_GROUP_FLAGS = [
    (0, "Once"),
    (1, "NotAlways"),
    (2, "Repeat"),
    (3, "NoMore"),
    (4, "Shuffle"),
    (5, "EditorMark"),
    (6, "UndoMark"),
    (7, "ComplexGroup"),
    (8, "Breakpoint"),
    (9, "AlwaysClean"),
    (10, "OrInGroup"),
    (11, "StopInGroup"),
    (12, "OrLogical"),
    (13, "Grouped"),
    (14, "Inactive"),
    (15, "NoGood"),
]

ACE_FLAGS = [
    (0, "Repeat"),
    (1, "Done"),
    (2, "Default"),
    (3, "DoneBeforeFadeIn"),
    (4, "NotDoneInStart"),
    (5, "Always"),
    (6, "Bad"),
    (7, "BadObject"),
]

ACE_OTHER_FLAGS = [
    (0, "Not"),
    (1, "Notable"),
    (2, "Monitorable"),
    (3, "ToDelete"),
    (4, "NewSound"),
]

SAMPLE_PARAM_FLAGS = [
    (0, "Uninterruptible"),
    (1, "Bad"),
    (2, "IPhoneAudioPlayer"),
    (3, "IPhoneOpenAL"),
]

POSITION_PARAM_FLAGS = [
    (0, "Direction"),
    (1, "Action"),
    (2, "InitialDirection"),
    (3, "DefaultDirection"),
]

GROUP_PARAM_FLAGS = [
    (0, "Inactive"),
    (1, "Closed"),
    (2, "ParentInactive"),
    (3, "GroupInactive"),
    (4, "Global"),
]

PROGRAM_PARAM_FLAGS = [
    (0, "Wait"),
    (1, "Hide"),
]

# Key code table (Windows virtual key codes used by MMF2)
VK_KEY_NAMES = {
    0: "None",
    1: "LButton",
    2: "RButton",
    4: "MButton",
    8: "Backspace",
    9: "Tab",
    13: "Return",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: "Space",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "Left",
    38: "Up",
    39: "Right",
    40: "Down",
    45: "Insert",
    46: "Delete",
    106: "Multiply",
    107: "Add",
    109: "Subtract",
    110: "Decimal",
    111: "Divide",
    144: "Numlock",
    186: ";",
    187: "=",
    188: ",",
    189: "-",
    190: ".",
    191: "/",
    192: "`",
    219: "[",
    220: "\\",
    221: "]",
    222: "'",
    226: "OEM_102",
}


def key_name(code):
    if code in VK_KEY_NAMES:
        return VK_KEY_NAMES[code]
    if 48 <= code <= 57:
        return chr(code)
    if 65 <= code <= 90:
        return chr(code)
    if 96 <= code <= 105:
        return f"Numpad {code - 96}"
    if 112 <= code <= 135:
        return f"F{code - 111}"
    return f"VK_{code}"


# Parameter code names and types
PARAM_NAMES = {
    1: "OBJECT",
    2: "TIME",
    3: "SHORT",
    4: "SHORT",
    5: "INT",
    6: "SAMPLE",
    7: "MUSIC",
    9: "CREATE",
    10: "SHORT",
    11: "SHORT",
    12: "SHORT",
    13: "EVERY",
    14: "KEY",
    15: "EXPRESSION",
    16: "POSITION",
    17: "JOYDIRECTION",
    18: "SHOOT",
    19: "ZONE",
    21: "SYSCREATE",
    22: "EXPRESSION",
    23: "COMPARISON",
    24: "COLOUR",
    25: "BUFFER4",
    26: "FRAME",
    27: "SAMLOOP",
    28: "MUSLOOP",
    29: "NEWDIRECTION",
    31: "TEXTNUMBER",
    32: "CLICK",
    33: "PROGRAM",
    34: "OLDPARAM_VARGLO",
    35: "CNDSAMPLE",
    36: "CNDMUSIC",
    37: "REMARK",
    38: "GROUP",
    39: "GROUPPOINTER",
    40: "FILENAME",
    41: "STRING",
    42: "CMPTIME",
    43: "PASTE",
    44: "VMKEY",
    45: "EXPSTRING",
    46: "CMPSTRING",
    47: "INKEFFECT",
    48: "MENU",
    49: "GLOBALVALUE",
    50: "ALTERABLEVALUE",
    51: "FLAG",
    52: "VARGLOBAL_EXP",
    53: "ALTERABLEVALUE_EXP",
    54: "FLAG_EXP",
    55: "EXTENSION",
    56: "8DIRECTIONS",
    57: "MVT",
    58: "GLOBALSTRING",
    59: "STRINGGLOBAL_EXP",
    60: "PROGRAM2",
    61: "ALTSTRING",
    62: "ALTSTRING_EXP",
    63: "FILENAME",
    64: "FASTLOOPNAME",
    65: "CHAR_ENCODING_INPUT",
    66: "CHAR_ENCODING_OUTPUT",
}

PARAM_KINDS = {
    1: "object",
    2: "time",
    3: "short",
    4: "short",
    5: "int",
    6: "sample",
    7: "sample",
    9: "create",
    10: "short",
    11: "short",
    12: "short",
    13: "every",
    14: "key",
    15: "expression",
    16: "position",
    17: "short",
    18: "shoot",
    19: "zone",
    21: "create",
    22: "expression",
    23: "expression",
    24: "colour",
    25: "int",
    26: "short",
    27: "expression",
    28: "expression",
    29: "int",
    31: "short",
    32: "click",
    33: "program",
    34: "int",
    35: "sample",
    36: "sample",
    37: "remark",
    38: "group",
    39: "group_pointer",
    40: "filename",
    41: "string",
    42: "compare_time",
    43: "short",
    44: "key",
    45: "expression",
    46: "expression",
    47: "two_shorts",
    48: "int",
    49: "short",
    50: "short",
    51: "two_shorts",
    52: "expression",
    53: "expression",
    54: "expression",
    55: "extension",
    56: "int",
    57: "short",
    58: "short",
    59: "expression",
    60: "short",
    61: "short",
    62: "expression",
    63: "filename",
    64: "string",
}

# Built-in ACE name tables (object_type -> num -> name)
COND_SYSTEM = {
    -7: {
        -1: "PlayerPlaying",
        -2: "CompareScore",
        -3: "NumberOfLives",
        -4: "PlayerKeyPressed",
        -5: "PlayerDied",
        -6: "PlayerKeyDown",
    },
    -6: {
        -1: "KeyPressed",
        -2: "KeyDown",
        -3: "MouseInZone",
        -4: "MouseOnObject",
        -5: "MouseClicked",
        -6: "MouseClickedInZone",
        -7: "ObjectClicked",
        -8: "WhileMousePressed",
        -9: "AnyKeyPressed",
        -10: "MouseVisible",
        -11: "MouseWheelUp",
        -12: "MouseWheelDown",
    },
    -5: {
        -1: "NoAllObjectsInZone_Old",
        -2: "AllObjectsInZone_Old",
        -3: "CompareObjectCount_Old",
        -4: "PickRandomObjectInZone_Old",
        -5: "PickRandomObject_Old",
        -6: "PickObjectsInZone_Old",
        -7: "PickFromFixed_Old",
        -8: "PickAlterableValue_Old",
        -11: "PickFlagOn_Old",
        -12: "PickFlagOff_Old",
        -13: "NoAllObjectsInZone",
        -14: "AllObjectsInZone",
        -15: "CompareObjectCount",
        -16: "PickRandomObjectInZone",
        -17: "PickRandomObject",
        -18: "PickObjectsInZone",
        -19: "PickFromFixed",
        -20: "PickAlterableValue",
        -21: "PickFlagOn",
        -22: "PickFlagOff",
        -23: "PickObjectsInLine",
    },
    -4: {
        -1: "TimerGreater",
        -2: "TimerLess",
        -3: "TimerEquals",
        -4: "Every",
        -5: "CompareAwayTime",
        -6: "OnTimerEvent",
        -7: "TimerEquals",
        -8: "Every",
    },
    -3: {
        -1: "StartOfFrame",
        -2: "EndOfFrame",
        -3: "Level",
        -4: "EndOfApplication",
        -5: "IsObstacle",
        -6: "IsLadder",
        -7: "VsyncEnabled",
        -8: "ApplicationResumed",
        -9: "FrameLoaded",
        -10: "FrameSaved",
    },
    -2: {
        -1: "SampleNotPlaying",
        -2: "SpecificMusicNotPlaying",
        -3: "NoSamplesPlaying",
        -4: "NoMusicPlaying",
        -5: "MusicFinished",
        -6: "SamplePaused",
        -7: "MusicPaused",
        -8: "ChannelNotPlaying",
        -9: "ChannelPaused",
    },
    -1: {
        -1: "Always",
        -2: "Never",
        -3: "Compare",
        -4: "RestrictFor",
        -5: "Repeat",
        -6: "Once",
        -7: "NotAlways",
        -8: "CompareGlobalValue",
        -9: "Remark",
        -10: "NewGroup",
        -11: "GroupEnd",
        -12: "GroupActivated",
        -13: "RecordKey",
        -14: "MenuSelected",
        -15: "FilesDropped",
        -16: "OnLoop",
        -17: "MenuChecked",
        -18: "MenuEnabled",
        -19: "MenuVisible",
        -20: "CompareGlobalString",
        -21: "CloseSelected",
        -22: "ClipboardDataAvailable",
        -23: "OnGroupActivation",
        -24: "OrFiltered",
        -25: "OrLogical",
        -26: "Chance",
        -27: "ElseIf",
        -28: "CompareGlobalValueIntEqual",
        -29: "CompareGlobalValueIntNotEqual",
        -30: "CompareGlobalValueIntLessEqual",
        -31: "CompareGlobalValueIntLess",
        -32: "CompareGlobalValueIntGreaterEqual",
        -33: "CompareGlobalValueIntGreater",
        -34: "CompareGlobalValueDoubleEqual",
        -35: "CompareGlobalValueDoubleNotEqual",
        -36: "CompareGlobalValueDoubleLessEqual",
        -37: "CompareGlobalValueDoubleLess",
        -38: "CompareGlobalValueDoubleGreaterEqual",
        -39: "CompareGlobalValueDoubleGreater",
        -40: "RunningAs",
    },
    2: {-81: "ObjectClicked"},
    4: {-81: "AnswerTrue", -82: "AnswerFalse", -83: "AnswerMatches"},
    7: {-81: "CompareCounter"},
    9: {
        -81: "SubApplicationFrameChanged",
        -82: "SubApplicationFinished",
        -83: "SubApplicationVisible",
        -84: "SubApplicationPaused",
    },
}

COND_COMMON = {
    -1: "AnimationFrame",
    -2: "AnimationFinished",
    -3: "AnimationPlaying",
    -4: "IsOverlapping",
    -5: "Reversed",
    -6: "Bouncing",
    -7: "MovementStopped",
    -8: "FacingInDirection",
    -9: "InsidePlayfield",
    -10: "OutsidePlayfield",
    -11: "EnteringPlayfield",
    -12: "LeavingPlayfield",
    -13: "OnBackgroundCollision",
    -14: "OnCollision",
    -15: "CompareSpeed",
    -16: "CompareY",
    -17: "CompareX",
    -18: "CompareDeceleration",
    -19: "CompareAcceleration",
    -20: "NodeReached",
    -21: "PathFinished",
    -22: "NearWindowBorder",
    -23: "IsOverlappingBackground",
    -24: "FlagOff",
    -25: "FlagOn",
    -26: "CompareFixedValue",
    -27: "CompareAlterableValue",
    -28: "ObjectInvisible",
    -29: "ObjectVisible",
    -30: "ObjectsInZone",
    -31: "NoObjectsInZone",
    -32: "NumberOfObjects",
    -33: "AllDestroyed",
    -34: "PickRandom",
    -35: "NamedNodeReached",
    -36: "CompareAlterableString",
    -37: "IsBold",
    -38: "IsItalic",
    -39: "IsUnderline",
    -40: "IsStrikeOut",
    -41: "OnObjectLoop",
    -42: "CompareAlterableValue",
    -43: "CompareAlterableValue",
}

ACT_SYSTEM = {
    -7: {
        0: "SetScore",
        1: "SetLives",
        2: "IgnoreControls",
        3: "RestoreControls",
        4: "AddScore",
        5: "AddLives",
        6: "SubtractScore",
        7: "SubtractLives",
        8: "ChangeControlType",
        9: "ChangeInputKey",
        10: "SetPlayerName",
    },
    -6: {0: "HideCursor", 1: "ShowCursor"},
    -5: {0: "CreateObject", 1: "CreateObjectByName"},
    -4: {0: "SetTimer", 1: "ScheduleEvent", 2: "ScheduleEventTimes"},
    -3: {
        0: "NextFrame",
        1: "PreviousFrame",
        2: "JumpToFrame",
        3: "PauseApplication",
        4: "EndApplication",
        5: "RestartApplication",
        6: "RestartFrame",
        7: "CenterDisplay",
        8: "CenterDisplayX",
        9: "CenterDisplayY",
        10: "LoadGame",
        11: "SaveGame",
        12: "ClearScreen",
        13: "ClearZone",
        14: "FullscreenMode",
        15: "WindowedMode",
        16: "SetFrameRate",
        17: "PauseApplicationWithKey",
        18: "PauseApplication",
        19: "EnableVsync",
        20: "DisableVsync",
        21: "SetVirtualWidth",
        22: "SetVirtualHeight",
        23: "SetFrameBackgroundColor",
        24: "DeleteCreatedBackdrops",
        25: "DeleteAllCreatedBackdrops",
        26: "SetFrameWidth",
        27: "SetFrameHeight",
        28: "SaveFrame",
        29: "LoadFrame",
        30: "LoadApplication",
        31: "PlayDemo",
        32: "SetFrameEffect",
        33: "SetFrameEffectParameter",
        34: "SetFrameEffectImage",
        35: "SetFrameAlphaCoefficient",
        36: "SetFrameRGBCoefficient",
    },
    -2: {
        0: "PlaySample",
        1: "StopAllSamples",
        2: "PlayMusic",
        3: "StopMusic",
        4: "PlayLoopingSample",
        5: "PlayLoopingMusic",
        6: "StopSample",
        7: "PauseSample",
        8: "ResumeSample",
        9: "PauseMusic",
        10: "ResumeMusic",
        11: "PlayChannelSample",
        12: "PlayLoopingChannelSample",
        13: "PauseChannel",
        14: "ResumeChannel",
        15: "StopChannel",
        16: "SetChannelPosition",
        17: "SetChannelVolume",
        18: "SetChannelPan",
        19: "SetSamplePosition",
        20: "SetMainVolume",
        21: "SetSampleVolume",
        22: "SetMainPan",
        23: "SetSamplePan",
        24: "PauseAllSounds",
        25: "ResumeAllSounds",
        26: "PlayMusicFile",
        27: "PlayLoopingMusicFile",
        28: "PlayChannelFileSample",
        29: "PlayLoopingChannelFileSample",
        30: "LockChannel",
        31: "UnlockChannel",
        32: "SetChannelFrequency",
        33: "SetSampleFrequency",
    },
    -1: {
        0: "Skip",
        1: "SkipMonitor",
        2: "ExecuteFixedProgram",
        3: "SetGlobalValue",
        4: "SubtractGlobalValue",
        5: "AddGlobalValue",
        6: "ActivateGroup",
        7: "DeactivateGroup",
        8: "ActivateMenu",
        9: "DeactivateMenu",
        10: "CheckMenu",
        11: "UncheckMenu",
        12: "ShowMenu",
        13: "HideMenu",
        14: "StartLoop",
        15: "StopLoop",
        16: "SetLoopIndex",
        17: "SetRandomSeed",
        18: "SendMenuCommand",
        19: "SetGlobalString",
        20: "SetClipboard",
        21: "ClearClipboard",
        22: "ExecuteEvaluatedProgram",
        23: "OpenDebugger",
        24: "PauseDebugger",
        25: "ExtractBinaryFile",
        26: "ReleaseBinaryFile",
        27: "SetGlobalValueInt",
        28: "SetGlobalValue2",
        29: "SetGlobalValueDouble",
        30: "SetGlobalValue3",
        31: "AddGlobalValueInt",
        32: "AddGlobalValue2",
        33: "AddGlobalValueDouble",
        34: "AddGlobalValue3",
        35: "SubtractGlobalValueInt",
        36: "SubtractGlobalValue2",
        37: "SubtractGlobalValueDouble",
        38: "SubtractGlobalValue3",
    },
    2: {
        80: "PasteActive",
        81: "BringToFront",
        82: "BringToBack",
        83: "AddBackdrop",
        84: "ReplaceColor",
        85: "SetScale",
        86: "SetXScale",
        87: "SetYScale",
        88: "SetAngle",
        89: "LoadActiveFrame",
    },
    3: {
        80: "EraseText",
        81: "DisplayText",
        82: "FlashText",
        83: "SetTextColor",
        84: "SetParagraph",
        85: "PreviousParagraph",
        86: "NextParagraph",
        87: "DisplayAlterableString",
        88: "SetString",
    },
    4: {80: "AskQuestion"},
    7: {
        80: "SetCounterValue",
        81: "AddCounterValue",
        82: "SubtractCounterValue",
        83: "SetMinimumValue",
        84: "SetMaximumValue",
        85: "SetCounterColor1",
        86: "SetCounterColor2",
    },
    9: {
        80: "RestartSubApplication",
        81: "RestartSubApplicationFrame",
        82: "NextSubApplicationFrame",
        83: "PreviousSubApplicationFrame",
        84: "EndSubApplication",
        85: "LoadApplication",
        86: "JumpSubApplicationFrame",
        87: "SetSubApplicationGlobalValue",
        88: "ShowSubApplication",
        89: "HideSubApplication",
        90: "SetSubApplicationGlobalString",
        91: "PauseSubApplication",
        92: "ResumeSubApplication",
    },
}

ACT_COMMON = {
    1: "SetPosition",
    2: "SetX",
    3: "SetY",
    4: "Stop",
    5: "Start",
    6: "SetSpeed",
    7: "SetMaximumSpeed",
    8: "Wrap",
    9: "Bounce",
    10: "Reverse",
    11: "NextMovement",
    12: "PreviousMovement",
    13: "SelectMovement",
    14: "LookAt",
    15: "StopAnimation",
    16: "StartAnimation",
    17: "ForceAnimation",
    18: "ForceDirection",
    19: "ForceSpeed",
    20: "RestoreAnimation",
    21: "RestoreDirection",
    22: "RestoreSpeed",
    23: "SetDirection",
    24: "Destroy",
    25: "SwapPosition",
    26: "Hide",
    27: "Show",
    28: "FlashDuring",
    29: "Shoot",
    30: "ShootToward",
    31: "SetAlterableValue",
    32: "AddToAlterable",
    33: "SubtractFromAlterable",
    34: "SpreadValue",
    35: "EnableFlag",
    36: "DisableFlag",
    37: "ToggleFlag",
    38: "SetInkEffect",
    39: "SetSemiTransparency",
    40: "ForceFrame",
    41: "RestoreFrame",
    42: "SetAcceleration",
    43: "SetDeceleration",
    44: "SetRotatingSpeed",
    45: "SetDirections",
    46: "BranchNode",
    47: "SetGravity",
    48: "GoToNode",
    49: "SetAlterableString",
    50: "SetFontName",
    51: "SetFontSize",
    52: "SetBold",
    53: "SetItalic",
    54: "SetUnderline",
    55: "SetStrikeOut",
    56: "SetTextColor",
    57: "BringToFront",
    58: "BringToBack",
    59: "MoveBehind",
    60: "MoveInFront",
    61: "MoveToLayer",
    62: "AddToDebugger",
    63: "SetEffect",
    64: "SetEffectParameter",
    65: "SetAlphaCoefficient",
    66: "SetRGBCoefficient",
    67: "SetEffectImage",
}

EXPR_SYSTEM = {
    0: {
        0: "End",
        2: "Plus",
        4: "Minus",
        6: "Multiply",
        8: "Divide",
        10: "Modulus",
        12: "Power",
        14: "AND",
        16: "OR",
        18: "XOR",
    },
    -7: {
        0: "PlayerScore",
        1: "PlayerLives",
        2: "PlayerInputDevice",
        3: "PlayerKeyName",
        4: "PlayerName",
    },
    -6: {0: "XMouse", 1: "YMouse", 2: "MouseWheelValue"},
    -5: {0: "TotalObjectCount"},
    -4: {
        0: "TimerValue",
        1: "TimerHundreds",
        2: "TimerSeconds",
        3: "TimerHours",
        4: "TimerMinutes",
        5: "TimerEventIndex",
    },
    -3: {
        0: "CurrentFrameOld",
        1: "PlayerCount",
        2: "XLeftFrame",
        3: "XRightFrame",
        4: "YTopFrame",
        5: "YBottomFrame",
        6: "FrameWidth",
        7: "FrameHeight",
        8: "CurrentFrame",
        9: "GetCollisionMask",
        10: "FrameRate",
        11: "GetVirtualWidth",
        12: "GetVirtualHeight",
        13: "FrameBackgroundColor",
        14: "DisplayMode",
        15: "PixelShaderVersion",
        16: "FrameAlphaCoefficient",
        17: "FrameRGBCoefficient",
        18: "FrameEffectParameter",
    },
    -2: {
        0: "GetMainVolume",
        1: "GetSampleVolume",
        2: "GetChannelVolume",
        3: "GetMainPan",
        4: "GetSamplePan",
        5: "GetChannelPan",
        6: "GetSamplePosition",
        7: "GetChannelPosition",
        8: "GetSampleDuration",
        9: "GetChannelDuration",
        10: "GetSampleFrequency",
        11: "GetChannelFrequency",
    },
    -1: {
        -3: "Virgule",
        -2: "EndParenthesis",
        -1: "Parenthesis",
        0: "Long",
        1: "Random",
        2: "GlobalValueExpression",
        3: "String",
        4: "ToString",
        5: "ToNumber",
        6: "ApplicationDrive",
        7: "ApplicationDirectory",
        8: "ApplicationPath",
        9: "ApplicationFilename",
        10: "Sin",
        11: "Cos",
        12: "Tan",
        13: "SquareRoot",
        14: "Log",
        15: "Ln",
        16: "Hex",
        17: "Bin",
        18: "Exp",
        19: "LeftString",
        20: "RightString",
        21: "MidString",
        22: "StringLength",
        23: "Double",
        24: "GlobalValue",
        28: "ToInt",
        29: "Abs",
        30: "Ceil",
        31: "Floor",
        32: "Acos",
        33: "Asin",
        34: "Atan",
        35: "Not",
        36: "DroppedFileCount",
        37: "DroppedFilename",
        38: "GetCommandLine",
        39: "GetCommandItem",
        40: "Min",
        41: "Max",
        42: "GetRGB",
        43: "GetRed",
        44: "GetGreen",
        45: "GetBlue",
        46: "LoopIndex",
        47: "NewLine",
        48: "Round",
        49: "GlobalStringExpression",
        50: "GlobalString",
        51: "LowerString",
        52: "UpperString",
        53: "Find",
        54: "ReverseFind",
        55: "GetClipboard",
        56: "TemporaryPath",
        57: "TemporaryBinaryFilePath",
        58: "FloatToString",
        59: "Atan2",
        60: "Zero",
        61: "Empty",
        62: "DistanceBetween",
        63: "AngleBetween",
        64: "ClampValue",
        65: "RandomRange",
    },
    2: {80: "GetColorAt", 81: "GetXScale", 82: "GetYScale", 83: "GetAngle"},
    3: {
        80: "CurrentParagraphIndex",
        81: "CurrentText",
        82: "GetParagraph",
        83: "TextAsNumber",
        84: "ParagraphCount",
    },
    7: {
        80: "CounterValue",
        81: "CounterMinimumValue",
        82: "CounterMaximumValue",
        83: "CounterColor1",
        84: "CounterColor2",
    },
    9: {
        80: "SubApplicationFrameNumber",
        81: "SubApplicationGlobalValue",
        82: "SubApplicationGlobalString",
    },
}

EXPR_COMMON = {
    1: "YPosition",
    2: "AnimationFrame",
    3: "Speed",
    4: "GetAcceleration",
    5: "GetDeceleration",
    6: "GetDirection",
    7: "ObjectLeft",
    8: "ObjectRight",
    9: "ObjectTop",
    10: "ObjectBottom",
    11: "XPosition",
    12: "FixedValue",
    13: "GetFlag",
    14: "AnimationNumber",
    15: "ObjectCount",
    16: "AlterableValue",
    17: "SemiTransparency",
    18: "MovementNumber",
    19: "AlterableString",
    20: "FontName",
    21: "FontSize",
    22: "FontColor",
    23: "ObjectLayer",
    24: "GetGravity",
    25: "ActionX",
    26: "ActionY",
    27: "AlphaCoefficient",
    28: "RGBCoefficient",
    29: "EffectParameter",
    30: "AlterableValueIndex",
    31: "AlterableStringIndex",
    32: "ObjectDistanceBetween",
    33: "ObjectAngleBetween",
    34: "ObjectLoopIndex",
    40: "GetWidth",
    41: "GetHeight",
}

EXPR_OP_SYMBOLS = {
    2: "+",
    4: "-",
    6: "*",
    8: "/",
    10: "mod",
    12: "pow",
    14: "and",
    16: "or",
    18: "xor",
}

# Extension ACE names (keyed by lowercase extension stem)
EXT_ACES = {
    "layer": {
        "actions": {
            0: "SendBackOneByFixed",
            1: "BringForwardOneByFixed",
            2: "SwapTwoObjectsByFixed",
            3: "StoreFixedValue",
            4: "BringToFrontByFixed",
            5: "SendToBackByFixed",
            6: "SendBackNByFixed",
            7: "BringForwardNByFixed",
            8: "ReverseAllObjects",
            9: "MoveAboveObjectByFixed",
            10: "MoveBelowObjectByFixed",
            11: "MoveToLevelNByFixed",
            12: "SortByXIncreasing",
            13: "SortByYIncreasing",
            14: "SortByXDecreasing",
            15: "SortByYDecreasing",
            16: "SendBackOne",
            17: "BringForwardOne",
            18: "SwapTwoObjects",
            19: "BringToFront",
            20: "SendToBack",
            21: "SendBackN",
            22: "BringForwardN",
            23: "MoveAboveObject",
            24: "MoveBelowObject",
            25: "MoveToLevelN",
            26: "SortByAltValueIncreasing",
            27: "SortByAltValueDecreasing",
            28: "SetLayerXByIndex",
            29: "SetLayerYByIndex",
            30: "SetLayerPosByIndex",
            31: "ShowLayerByIndex",
            32: "HideLayerByIndex",
            33: "SetLayerXByName",
            34: "SetLayerYByName",
            35: "SetLayerPosByName",
            36: "ShowLayerByName",
            37: "HideLayerByName",
            38: "SetCurrentLayerByIndex",
            39: "SetCurrentLayerByName",
            40: "SetLayerXCoeffByIndex",
            41: "SetLayerYCoeffByIndex",
            42: "SetLayerXCoeffByName",
            43: "SetLayerYCoeffByName",
        },
        "conditions": {
            0: "IsObjectAtBackByFixed",
            1: "IsObjectAtFrontByFixed",
            2: "IsObjectAboveByFixed",
            3: "IsObjectBelowByFixed",
            4: "IsObjectBetweenByFixed",
            5: "IsObjectAtBack",
            6: "IsObjectAtFront",
            7: "IsObjectAbove",
            8: "IsObjectBelow",
            9: "IsObjectBetween",
            10: "IsLayerVisibleByIndex",
            11: "IsLayerVisibleByName",
        },
        "expressions": {
            0: "GetFixedValue",
            1: "GetTopObjectFixedValue",
            2: "GetBottomObjectFixedValue",
            3: "GetLevelDescription",
            4: "Get10LevelDescriptions",
            5: "GetNumberOfLevels",
            6: "GetObjectLevel",
            7: "GetFixedValueFromLevel",
            8: "GetLayerXByIndex",
            9: "GetLayerYByIndex",
            10: "GetLayerXByName",
            11: "GetLayerYByName",
            12: "GetLayerCount",
            13: "GetLayerNameByIndex",
            14: "GetLayerIndexByName",
            15: "GetCurrentLayer",
            16: "GetLayerXCoeffByIndex",
            17: "GetLayerYCoeffByIndex",
            18: "GetLayerXCoeffByName",
            19: "GetLayerYCoeffByName",
        },
    },
    "txtblt": {
        "actions": {
            0: "SetText",
            1: "SetPosition",
            2: "SetX",
            3: "SetY",
            4: "SetCharWidth",
            5: "SetCharHeight",
            6: "SetCharOffset",
            7: "SetCharMap",
            13: "LoadImage",
            14: "SaveImage",
            15: "SetImageWidth",
            16: "SetImageHeight",
            17: "SetImageXOffset",
            18: "SetImageYOffset",
            19: "SetTransparencyOn",
            20: "SetTransparencyOff",
            21: "ToggleTransparency",
            25: "SetTextFunctionsOn",
            26: "SetTextFunctionsOff",
            27: "ToggleTextFunctions",
            31: "SetWordWrappingOn",
            32: "SetWordWrappingOff",
            33: "ToggleWordWrapping",
            34: "LoadTextFromFile",
            35: "SaveTextToFile",
            36: "SetHorizontalAlignment",
            37: "SetVerticalAlignment",
            38: "SetTopMargin",
            39: "SetLeftMargin",
            40: "SetRightMargin",
            41: "SetBottomMargin",
            42: "SetHorizontalScroll",
            43: "SetVerticalScroll",
            44: "SetHorizontalSpacing",
            45: "SetVerticalSpacing",
            46: "SetMultilineOn",
            47: "SetMultilineOff",
            48: "ToggleMultiline",
            49: "AppendText",
            50: "SetAnimationSpeed",
            51: "SetAnimationType",
            52: "SetAnimationParam",
            53: "SetTabWidth",
            54: "LoadTextUsingSelector",
            55: "SaveTextUsingSelector",
            56: "SetTransparentColor",
            57: "ReplaceColor",
            58: "SetObjectWidth",
            59: "SetObjectHeight",
            60: "CallbackSetCharDestX",
            61: "CallbackSetCharDestY",
            62: "CallbackSetCharSrcX",
            63: "CallbackSetCharSrcY",
            64: "CallbackSetCharWidth",
            65: "CallbackSetCharHeight",
            66: "CallbackSetCharTransparency",
            67: "CallbackSetChar",
            68: "CallbackSetCharImageXOffset",
            69: "CallbackSetCharImageYOffset",
            70: "CallbackSetLineX",
            71: "CallbackSetLineY",
            72: "CallbackSetLineTransparency",
            73: "CallbackSetLineImageXOffset",
            74: "CallbackSetLineImageYOffset",
            75: "BalloonOff",
            76: "BalloonSet",
            77: "BalloonSetSource",
            78: "BalloonSetSize",
            79: "SendMessage",
        },
        "conditions": {
            0: "IsTransparent",
            1: "TextFunctionsEnabled",
            2: "WordWrapped",
            3: "Multiline",
            4: "OnBeginCallback",
            5: "OnEndCallback",
            6: "OnLineBeginCallback",
            7: "OnLineEndCallback",
            8: "OnCharacterCallback",
        },
        "expressions": {
            0: "GetText",
            1: "GetCharWidth",
            2: "GetCharHeight",
            3: "GetCharOffset",
            4: "GetCharMap",
            5: "GetImageWidth",
            6: "GetImageHeight",
            7: "GetImageFilename",
            9: "GetHorizontalAlignment",
            10: "GetVerticalAlignment",
            11: "GetTopMargin",
            12: "GetLeftMargin",
            13: "GetRightMargin",
            14: "GetBottomMargin",
            15: "GetHorizontalScroll",
            16: "GetVerticalScroll",
            17: "GetHorizontalSpacing",
            18: "GetVerticalSpacing",
            19: "GetX",
            20: "GetY",
            21: "GetWidth",
            22: "GetHeight",
            23: "ToAsciiValue",
            24: "ToAsciiChar",
            25: "GetUppercase",
            26: "GetLowercase",
            27: "GetReverse",
            28: "GetLeft",
            29: "GetRight",
            30: "GetMid",
            31: "GetLength",
            32: "GetLineCount",
            33: "GetLine",
            34: "GetImageXOffset",
            35: "GetImageYOffset",
            36: "GetAnimationSpeed",
            37: "GetAnimationType",
            38: "GetAnimationParam",
            39: "GetTabWidth",
            40: "GetTextFilename",
            41: "GetTransparentColor",
            42: "GetCharFromMap",
            43: "CallbackCurrentCharOnLine",
            44: "CallbackCurrentLineNumber",
            45: "CallbackCharCountOnLine",
            46: "CallbackLineCount",
            47: "CallbackCharDestX",
            48: "CallbackCharDestY",
            49: "CallbackCharSrcX",
            50: "CallbackCharSrcY",
            51: "CallbackCharWidth",
            52: "CallbackCharHeight",
            53: "CallbackCharTransparency",
            54: "CallbackChar",
            55: "CallbackCharImageXOffset",
            56: "CallbackCharImageYOffset",
            57: "CallbackLineX",
            58: "CallbackLineY",
            59: "CallbackLineTransparency",
            60: "CallbackLineImageXOffset",
            61: "CallbackLineImageYOffset",
            62: "BalloonGetX",
            63: "BalloonGetY",
            64: "BalloonGetHandle",
            65: "BalloonGetFlags",
            66: "BalloonGetMinX",
            67: "BalloonGetMinY",
            68: "BalloonGetMaxX",
            69: "BalloonGetMaxY",
        },
    },
    "kclist": {
        "actions": {
            0: "LoadListFile",
            1: "LoadDrivesList",
            2: "LoadDirectoryList",
            3: "LoadFileList",
            4: "SaveListFile",
            5: "Reset",
            6: "AddLine",
            7: "InsertLine",
            8: "DeleteLine",
            9: "SetCurrentLine",
            10: "Show",
            11: "Hide",
            12: "GetFocus",
            13: "Highlight",
            14: "Dehighlight",
            19: "SetXSize",
            20: "SetYSize",
            21: "LoseFocus",
            22: "ScrollToTop",
            23: "ScrollToLine",
            24: "ScrollToEnd",
            25: "SetTextColor",
            26: "SetBackgroundColor",
            27: "ListFonts",
            28: "ListFontSizes",
            29: "SetLineData",
            30: "ChangeLine",
        },
        "conditions": {
            0: "IsVisible",
            1: "IsEnabled",
            2: "DoubleClicked",
            3: "SelectionChanged",
            4: "HasFocus",
        },
        "expressions": {
            0: "GetCurrentLineIndex",
            1: "GetCurrentLine",
            2: "GetCurrentDirectoryLine",
            3: "GetCurrentDriveLine",
            4: "GetLine",
            5: "GetDirectoryLine",
            6: "GetDriveLine",
            7: "GetLineCount",
            10: "GetXSize",
            11: "GetYSize",
            12: "GetTextColor",
            13: "GetBackgroundColor",
            14: "FindString",
            15: "FindStringExact",
            16: "GetLastInsertedIndex",
            17: "GetLineData",
        },
    },
    "parser": {
        "actions": {
            0: "SetSourceString",
            1: "SaveToFile",
            2: "LoadFromFile",
            3: "AppendToFile",
            4: "AppendFromFile",
            5: "ResetDelimiters",
            6: "AddDelimiter",
            7: "SetDelimiter",
            8: "DeleteDelimiterIndex",
            9: "DeleteDelimiter",
            10: "SetDefaultDelimiterIndex",
            11: "SetDefaultDelimiter",
            12: "SaveAsCSV",
            13: "LoadFromCSV",
            14: "SaveAsMMFArray",
            15: "LoadFromMMFArray",
            16: "SaveAsDynamicArray",
            17: "LoadFromDynamicArray",
            18: "SetCaseInsensitive",
            19: "SetCaseSensitive",
            20: "SetSearchModeLiteral",
            21: "SetSearchModeWildcards",
            22: "SaveAsINI",
            23: "LoadFromINI",
        },
        "conditions": {
            0: "IsURLSafe",
        },
        "expressions": {
            0: "GetString",
            1: "GetLength",
            2: "LeftSubstring",
            3: "RightSubstring",
            4: "MiddleSubstring",
            5: "GetSubstringCount",
            6: "GetSubstringIndex",
            7: "GetFirstSubstringIndex",
            8: "GetLastSubstringIndex",
            9: "RemoveSubstrings",
            10: "ReplaceSubstrings",
            11: "InsertSubstring",
            12: "ReverseString",
            13: "UppercaseString",
            14: "LowercaseString",
            15: "URLEncode",
            16: "GetAsciiChar",
            17: "GetAsciiValue",
            18: "GetAsciiValueList",
            19: "GetDelimiterCount",
            20: "GetDelimiter",
            21: "GetDelimiterIndex",
            22: "GetDefaultDelimiter",
            23: "GetDefaultDelimiterIndex",
            24: "GetElementCount",
            25: "SetElement",
            26: "InsertElement",
            27: "AppendElement",
            28: "PrependElement",
            29: "GetElement",
            30: "GetFirstElement",
            31: "GetLastElement",
            32: "FindElementMatching",
            33: "FindElementContaining",
            34: "DeleteElement",
            35: "SwapElements",
            36: "SortElementsAscending",
            37: "SortElementsDescending",
            38: "ChangeDelimiters",
            39: "SetStringReturnEmpty",
            40: "SetStringReturnZero",
            41: "GetMD5",
        },
    },
    "kcwctrl": {
        "actions": {
            0: "SetWindowX",
            1: "SetWindowY",
            2: "SetWindowPosition",
            3: "SetWindowWidth",
            4: "SetWindowHeight",
            5: "BringWindowToTop",
            6: "BringWindowToBack",
            7: "SetAlwaysOnTop",
            8: "SetNotAlwaysOnTop",
            9: "ShowWindow",
            10: "HideWindow",
            11: "MinimizeWindow",
            12: "MaximizeWindow",
            13: "RestoreWindow",
            17: "ImmediateMove",
            18: "SetWindowTitle",
            19: "SaveFocus",
            20: "RestoreFocus",
            21: "SetFocus",
            22: "FlashWindowInTaskbar",
            23: "SetBackgroundColor",
            24: "AttachToDesktop",
            25: "DetachFromDesktop",
            26: "SetFrameWindowX",
            27: "SetFrameWindowY",
            28: "SetFrameWindowWidth",
            29: "SetFrameWindowHeight",
        },
        "conditions": {
            0: "WindowIsMinimized",
            1: "WindowIsMaximized",
            2: "WindowIsVisible",
            3: "ApplicationIsActive",
            4: "WindowHasFocus",
            5: "WindowIsAttachedToDesktop",
        },
        "expressions": {
            0: "GetWindowX",
            1: "GetWindowY",
            2: "GetWindowWidth",
            3: "GetWindowHeight",
            4: "GetScreenWidth",
            5: "GetScreenHeight",
            6: "GetScreenDepth",
            7: "GetClientWidth",
            8: "GetClientHeight",
            9: "GetWindowTitle",
            10: "GetBackgroundColor",
            11: "GetFrameWindowX",
            12: "GetFrameWindowY",
            13: "GetFrameWindowWidth",
            14: "GetFrameWindowHeight",
        },
    },
}


# --------------------------------------------------------------------------- helpers

class ParseError(Exception):
    pass


def sha256_hex(b):
    return hashlib.sha256(b).hexdigest()


def decode_flags(value, spec):
    out = {}
    known_mask = 0
    for bit, name in spec:
        out[name] = bool(value & (1 << bit))
        known_mask |= (1 << bit)
    unknown = value & ~known_mask
    if unknown:
        out["_unknown_bits"] = f"0x{unknown:x}"
    return out


def rgb_hex(rgb):
    return f"#{rgb[0]:02x}{rgb[1]:02x}{rgb[2]:02x}"


def write_png(path, w, h, rgba):
    def png_chunk(tag, payload):
        c = struct.pack(">I", len(payload)) + tag + payload
        return c + struct.pack(">I", zlib.crc32(tag + payload) & 0xFFFFFFFF)

    stride = w * 4
    assert len(rgba) == stride * h, f"RGBA length mismatch: {len(rgba)} != {stride * h}"
    raw = b"".join(b"\x00" + rgba[y * stride:(y + 1) * stride] for y in range(h))
    data = (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", struct.pack(">IIBBBBB", w, h, 8, 6, 0, 0, 0))
        + png_chunk(b"IDAT", zlib.compress(raw, 9))
        + png_chunk(b"IEND", b"")
    )
    with open(path, "wb") as f:
        f.write(data)


def write_json(path, obj):
    with open(path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(obj, f, indent=2, ensure_ascii=False)
        f.write("\n")


_SAFE = re.compile(r"[^A-Za-z0-9_.\-]+")


def safe_stem(name, fallback):
    s = _SAFE.sub("_", (name or "").strip()).strip("._")
    return s or fallback


class Reader:
    def __init__(self, data, pos=0, unicode_mode=False):
        self.d = data
        self.p = pos
        self.unicode = unicode_mode

    def remaining(self):
        return len(self.d) - self.p

    def assert_end(self, context):
        if self.p != len(self.d):
            rem = self.d[self.p:]
            raise ParseError(
                f"{context}: unconsumed {len(rem)} bytes at offset {self.p}/{len(self.d)}: {rem[:32].hex()}"
            )

    def _need(self, n):
        if self.p + n > len(self.d):
            raise ParseError(f"Unexpected EOF: need {n} bytes at {self.p}/{len(self.d)}")

    def read(self, n=None):
        if n is None:
            out = self.d[self.p:]
            self.p = len(self.d)
            return out
        self._need(n)
        out = self.d[self.p:self.p + n]
        self.p += n
        return out

    def skip(self, n):
        self._need(n)
        self.p += n

    def seek(self, pos):
        if pos < 0 or pos > len(self.d):
            raise ParseError(f"Seek out of bounds: {pos} (len={len(self.d)})")
        self.p = pos

    def u8(self):
        self._need(1)
        v = self.d[self.p]
        self.p += 1
        return v

    def i8(self):
        self._need(1)
        v = struct.unpack_from("<b", self.d, self.p)[0]
        self.p += 1
        return v

    def u16(self):
        self._need(2)
        v = struct.unpack_from("<H", self.d, self.p)[0]
        self.p += 2
        return v

    def i16(self):
        self._need(2)
        v = struct.unpack_from("<h", self.d, self.p)[0]
        self.p += 2
        return v

    def u32(self):
        self._need(4)
        v = struct.unpack_from("<I", self.d, self.p)[0]
        self.p += 4
        return v

    def i32(self):
        self._need(4)
        v = struct.unpack_from("<i", self.d, self.p)[0]
        self.p += 4
        return v

    def f32(self):
        self._need(4)
        v = struct.unpack_from("<f", self.d, self.p)[0]
        self.p += 4
        return v

    def f64(self):
        self._need(8)
        v = struct.unpack_from("<d", self.d, self.p)[0]
        self.p += 8
        return v

    def color(self):
        self._need(4)
        r, g, b, pad = self.d[self.p:self.p + 4]
        self.p += 4
        return [r, g, b]

    def cstr_ansi(self, fixed_len=None):
        if fixed_len is not None:
            raw = self.read(fixed_len)
            nul = raw.find(b"\x00")
            if nul != -1:
                raw = raw[:nul]
            return raw.decode("cp1252", errors="replace")
        nul = self.d.find(b"\x00", self.p)
        if nul == -1:
            raw = self.d[self.p:]
            self.p = len(self.d)
        else:
            raw = self.d[self.p:nul]
            self.p = nul + 1
        return raw.decode("cp1252", errors="replace")

    def cstr_utf16(self, fixed_chars=None):
        if fixed_chars is not None:
            raw = self.read(fixed_chars * 2)
            out = bytearray()
            for i in range(0, len(raw), 2):
                if raw[i:i + 2] == b"\x00\x00":
                    break
                out.extend(raw[i:i + 2])
            return out.decode("utf-16-le", errors="replace")
        out = bytearray()
        while self.p + 2 <= len(self.d):
            ch = self.d[self.p:self.p + 2]
            self.p += 2
            if ch == b"\x00\x00":
                break
            out.extend(ch)
        return out.decode("utf-16-le", errors="replace")

    def cstr(self, fixed_chars=None):
        if self.unicode:
            return self.cstr_utf16(fixed_chars)
        return self.cstr_ansi(fixed_chars)

    def zlib_stream(self):
        dec_size = self.u32()
        comp_size = self.u32()
        comp = self.read(comp_size)
        dec = zlib.decompress(comp)
        if len(dec) != dec_size:
            raise ParseError(f"zlib decompressed size mismatch: {len(dec)} != {dec_size}")
        return dec


# --------------------------------------------------------------------------- PE & PackData

def find_pe_overlay(data):
    if data[:2] != b"MZ":
        raise ParseError("Not an MZ executable")
    pe_ofs = struct.unpack_from("<I", data, 60)[0]
    if data[pe_ofs:pe_ofs + 4] != b"PE\x00\x00":
        raise ParseError("Invalid PE header")
    num_sections = struct.unpack_from("<H", data, pe_ofs + 6)[0]
    opt_size = struct.unpack_from("<H", data, pe_ofs + 20)[0]
    sec_ofs = pe_ofs + 24 + opt_size
    overlay = 0
    for i in range(num_sections):
        s = sec_ofs + i * 40
        name = data[s:s + 8].rstrip(b"\x00").decode("ascii", errors="replace")
        raw_size, raw_ptr = struct.unpack_from("<II", data, s + 16)
        if name == ".extra":
            return raw_ptr
        if raw_ptr + raw_size > overlay:
            overlay = raw_ptr + raw_size
    return overlay


def parse_pack_data(r):
    start = r.p
    magic = r.read(8)
    if magic != PACK_MAGIC:
        raise ParseError(f"Invalid pack header magic: {magic.hex()}")
    header_size = r.u32()
    if header_size != 32:
        raise ParseError(f"Unexpected pack header size: {header_size}")
    data_size = r.u32()
    format_version = r.u32()
    u1 = r.u32()
    u2 = r.u32()
    count = r.u32()

    # Probe whether entries include the 4-byte 'bingo' hash field
    probe_pos = r.p
    probe_ok = True
    for _ in range(count):
        if r.remaining() < 2:
            probe_ok = False
            break
        nlen = r.u16()
        if r.remaining() < nlen + 4:
            probe_ok = False
            break
        r.skip(nlen)
        dlen = r.u32()
        if r.remaining() < dlen:
            probe_ok = False
            break
        r.skip(dlen)
    has_bingo = not (probe_ok and r.remaining() >= 4 and r.d[r.p:r.p + 4] in (GAME_MAGIC_ANSI, GAME_MAGIC_UNICODE))
    r.seek(probe_pos)

    files = []
    for _ in range(count):
        nlen = r.u16()
        filename = r.read(nlen).decode("cp1252", errors="replace")
        bingo = r.u32() if has_bingo else None
        raw_size = r.u32()
        raw_bytes = r.read(raw_size)
        try:
            dec_bytes = zlib.decompress(raw_bytes)
            compressed = True
        except zlib.error:
            dec_bytes = raw_bytes
            compressed = False
        files.append({
            "filename": filename,
            "bingo": bingo,
            "compressed": compressed,
            "raw_size": raw_size,
            "size": len(dec_bytes),
            "sha256": sha256_hex(dec_bytes),
        })

    expected_end = start + data_size - 32
    if r.p != expected_end:
        raise ParseError(f"PackData size mismatch: ended at {r.p}, expected {expected_end}")

    return {
        "header_size": header_size,
        "data_size": data_size,
        "format_version": format_version,
        "reserved": [u1, u2],
        "has_bingo": has_bingo,
        "files": files,
    }


def read_chunk_list(r):
    chunks = []
    while True:
        cid = r.u16()
        flags = r.u16()
        size = r.u32()
        raw = r.read(size)
        if flags & ~1:
            raise ParseError(f"Unsupported chunk flags {flags} on chunk {cid} ({CHUNK_NAMES.get(cid, '?')})")
        if flags & 1:
            cr = Reader(raw)
            data = cr.zlib_stream()
            cr.assert_end(f"zlib wrapper for chunk {cid}")
        else:
            data = raw
        chunks.append({
            "id": cid,
            "hex_id": f"0x{cid:04x}",
            "name": CHUNK_NAMES.get(cid, f"UNKNOWN_{cid}"),
            "flags": flags,
            "raw_size": size,
            "size": len(data),
            "sha256": sha256_hex(data),
            "data": data,
            "decoded": False,
        })
        if cid == CHUNK_LAST:
            break
    return chunks


# --------------------------------------------------------------------------- Chunk decoders

def parse_logfont(r, old=False):
    rd = r.i16 if old else r.i32
    height = rd()
    width = rd()
    escapement = rd()
    orientation = rd()
    weight = rd()
    italic = r.u8()
    underline = r.u8()
    strike_out = r.u8()
    char_set = r.u8()
    out_precision = r.u8()
    clip_precision = r.u8()
    quality = r.u8()
    pitch_and_family = r.u8()
    face_name = r.cstr(32)
    return {
        "height": height,
        "width": width,
        "escapement": escapement,
        "orientation": orientation,
        "weight": weight,
        "bold": weight >= 700,
        "point_size": -int(round(height / (96.0 / 72.0))) if height < 0 else height,
        "italic": bool(italic),
        "underline": bool(underline),
        "strike_out": bool(strike_out),
        "char_set": char_set,
        "out_precision": out_precision,
        "clip_precision": clip_precision,
        "quality": quality,
        "pitch_and_family": pitch_and_family,
        "face_name": face_name,
    }


def parse_app_header(data, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    size = r.u32()
    if size != len(data):
        raise ParseError(f"AppHeader size mismatch: {size} != {len(data)}")
    flags_raw = r.u16()
    new_flags_raw = r.u16()
    mode = r.i16()
    other_flags_raw = r.u16()
    window_width = r.u16()
    window_height = r.u16()
    initial_score = r.u32() ^ 0xFFFFFFFF
    initial_lives = r.u32() ^ 0xFFFFFFFF

    control_types = [r.i16() for _ in range(4)]
    controls = []
    for p_idx in range(4):
        keys = {}
        for kname in ("up", "down", "left", "right", "button1", "button2", "button3", "button4"):
            code = r.i16()
            keys[kname] = {"code": code, "name": key_name(code)}
        ct = control_types[p_idx]
        controls.append({
            "player": p_idx + 1,
            "control_type": ct,
            "control_type_name": CONTROL_TYPES.get(ct, f"Unknown({ct})"),
            "keys": keys,
        })

    border_color = r.color()
    number_of_frames = r.u32()
    frame_rate = r.u32()
    windows_menu_index = r.u8()
    pad = r.read(3)
    r.assert_end("AppHeader")

    return {
        "flags_raw": flags_raw,
        "flags": decode_flags(flags_raw, APP_HEADER_FLAGS),
        "new_flags_raw": new_flags_raw,
        "new_flags": decode_flags(new_flags_raw, APP_HEADER_NEW_FLAGS),
        "mode": mode,
        "graphic_mode": GRAPHIC_MODES.get(mode, f"Unknown({mode})"),
        "other_flags_raw": other_flags_raw,
        "other_flags": decode_flags(other_flags_raw, APP_HEADER_OTHER_FLAGS),
        "window_width": window_width,
        "window_height": window_height,
        "initial_score": initial_score,
        "initial_lives": initial_lives,
        "controls": controls,
        "border_color": border_color,
        "border_color_hex": rgb_hex(border_color),
        "number_of_frames": number_of_frames,
        "frame_rate": frame_rate,
        "windows_menu_index": windows_menu_index,
        "reserved_pad": pad.hex(),
    }


def parse_extended_header(data):
    r = Reader(data)
    flags_raw = r.u32()
    build_type = r.u32()
    build_flags = r.u32()
    screen_ratio_tolerance = r.i16()
    screen_angle = r.i16()
    unused = r.u32()
    r.assert_end("ExtendedHeader")
    return {
        "flags_raw": flags_raw,
        "flags": decode_flags(flags_raw, EXTENDED_HEADER_FLAGS),
        "build_type": build_type,
        "build_flags": build_flags,
        "screen_ratio_tolerance": screen_ratio_tolerance,
        "screen_angle": screen_angle,
        "unused": unused,
    }


def parse_string_chunk(data, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    s = r.cstr()
    r.assert_end("StringChunk")
    return s


def parse_app_menu(data):
    r = Reader(data)
    header_size = r.u32()
    menu_offset = r.i32()
    menu_size = r.i32()
    if menu_size == 0:
        r.assert_end("AppMenu(empty)")
        return {"items": [], "accelerators": []}
    accel_offset = r.i32()
    accel_size = r.i32()
    if header_size != 20 or menu_offset != 20:
        raise ParseError(f"Unexpected AppMenu offsets: hdr={header_size} menu={menu_offset}")
    r.seek(menu_offset)
    menu_hdr = r.u32()

    def read_menu_items():
        items = []
        while True:
            flags = r.u16()
            is_popup = bool(flags & 0x10)
            is_end = bool(flags & 0x80)
            item_id = None if is_popup else r.u16()
            name = r.cstr_utf16()
            mnemonic = None
            idx = name.find("&")
            if idx != -1 and idx + 1 < len(name):
                mnemonic = name[idx + 1].upper()
            entry = {
                "flags": flags,
                "id": item_id,
                "name": name,
                "mnemonic": mnemonic,
            }
            if is_popup:
                entry["children"] = read_menu_items()
            items.append(entry)
            if is_end:
                break
        return items

    items = read_menu_items()
    if r.p != accel_offset:
        raise ParseError(f"AppMenu items ended at {r.p}, expected accel_offset {accel_offset}")

    accels = []
    if accel_size % 8 != 0:
        raise ParseError(f"AppMenu accel_size {accel_size} not multiple of 8")
    for _ in range(accel_size // 8):
        shift = r.u8()
        pad1 = r.u8()
        key = r.u16()
        cmd_id = r.u16()
        pad2 = r.u16()
        accels.append({
            "shift": shift,
            "key": key,
            "key_name": key_name(key),
            "id": cmd_id,
        })
    r.assert_end("AppMenu")
    return {
        "menu_header": menu_hdr,
        "items": items,
        "accelerators": accels,
    }


def parse_app_icon(data):
    r = Reader(data)
    bih_size = r.u32()
    if bih_size != 40:
        raise ParseError(f"Unexpected AppIcon BITMAPINFOHEADER size: {bih_size}")
    w = r.i32()
    h_double = r.i32()
    planes = r.u16()
    bpp = r.u16()
    comp = r.u32()
    img_size = r.u32()
    r.skip(bih_size - 24)
    if w != 16 or h_double not in (16, 32) or bpp != 8:
        raise ParseError(f"Unexpected AppIcon geometry: {w}x{h_double} {bpp}bpp")
    palette = []
    for _ in range(256):
        b, g, red, _ = r.read(4)
        palette.append((red, g, b))
    xor_rows = []
    for _ in range(16):
        xor_rows.append(r.read(16))
    xor_rows.reverse()  # BMP bottom-up
    # AND mask: 16 rows, each 16 bits = 2 bytes, padded to 4-byte DWORD boundary (or 2 bytes packed)
    rem = r.remaining()
    if rem == 64:
        mask_stride = 4
    elif rem == 32:
        mask_stride = 2
    else:
        raise ParseError(f"Unexpected AppIcon AND mask size: {rem}")
    and_rows = [r.read(mask_stride) for _ in range(16)]
    and_rows.reverse()
    r.assert_end("AppIcon")

    rgba = bytearray(16 * 16 * 4)
    for y in range(16):
        for x in range(16):
            red, g, b = palette[xor_rows[y][x]]
            mask_byte = and_rows[y][x // 8]
            transparent = bool(mask_byte & (0x80 >> (x % 8)))
            o = (y * 16 + x) * 4
            rgba[o:o + 4] = bytes((red, g, b, 0 if transparent else 255))
    return bytes(rgba), {"width": 16, "height": 16, "bpp": bpp, "planes": planes, "compression": comp}


def parse_extensions(data, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    count = r.u16()
    preload = r.u16()
    items = []
    for _ in range(count):
        start = r.p
        size = r.i16()
        if size < 0:
            size = -size
        handle = r.i16()
        magic_number = r.u32()
        version_ls = r.u32()
        version_ms = r.u32()
        full_name = r.cstr()
        sub_type = r.cstr()
        if r.p > start + size:
            raise ParseError(f"Extension entry overrun: {r.p} > {start + size}")
        pad = r.read(start + size - r.p)
        if any(pad):
            raise ParseError(f"Non-zero padding in Extension entry {full_name}: {pad.hex()}")
        stem, ext = full_name.rsplit(".", 1) if "." in full_name else (full_name, "")
        items.append({
            "handle": handle,
            "object_type": EXTENSION_BASE + handle,
            "filename": full_name,
            "name": stem,
            "extension": ext,
            "sub_type": sub_type,
            "magic_number": magic_number,
            "version_ls": version_ls,
            "version_ms": version_ms,
        })
    r.assert_end("ExtensionList")
    return {"preload": preload, "items": items}


def parse_global_values(data):
    r = Reader(data)
    count = r.u16()
    values = []
    for _ in range(count):
        t = r.u8()
        if t == 0:
            values.append({"type": "int", "value": r.i32()})
        elif t == 2:
            values.append({"type": "double", "value": r.f64()})
        else:
            raise ParseError(f"Unknown GlobalValue type {t}")
    # Trailing temp flags (1 byte per value)
    temps = list(r.read(count))
    r.assert_end("GlobalValues")
    for v, tmp in zip(values, temps):
        v["temp"] = tmp
    return values


def parse_global_strings(data, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    count = r.u32()
    items = [r.cstr() for _ in range(count)]
    r.assert_end("GlobalStrings")
    return items


def parse_secnum(data):
    r = Reader(data)
    eax = r.i32()
    ecx = r.i32()
    r.assert_end("SecNum")
    tick_count = (eax ^ 0xBD75329) & 0xFFFFFFFF
    serial_slice = (((ecx + eax) ^ 0xF75A3F) ^ eax) - 10
    return {"tick_count": tick_count, "serial_slice": serial_slice}


def parse_offsets(data):
    if len(data) % 4 != 0:
        raise ParseError(f"Offsets chunk size {len(data)} not multiple of 4")
    r = Reader(data)
    out = [r.u32() for _ in range(len(data) // 4)]
    r.assert_end("Offsets")
    return out


# --------------------------------------------------------------------------- Objects (FrameItems)

def parse_shape(r):
    border_size = r.i16()
    border_color = r.color()
    shape = r.i16()
    fill_type = r.i16()
    out = {
        "border_size": border_size,
        "border_color": border_color,
        "border_color_hex": rgb_hex(border_color),
        "shape": shape,
        "shape_name": SHAPE_TYPES.get(shape, f"Unknown({shape})"),
        "fill_type": fill_type,
        "fill_type_name": FILL_TYPES.get(fill_type, f"Unknown({fill_type})"),
    }
    if shape == 1:  # Line
        lf = r.u16()
        out["line_flags_raw"] = lf
        out["line_flags"] = decode_flags(lf, SHAPE_LINE_FLAGS)
    elif fill_type == 1:  # Solid
        c1 = r.color()
        out["color1"] = c1
        out["color1_hex"] = rgb_hex(c1)
    elif fill_type == 2:  # Gradient
        c1 = r.color()
        c2 = r.color()
        gf = r.i16()
        out["color1"] = c1
        out["color1_hex"] = rgb_hex(c1)
        out["color2"] = c2
        out["color2_hex"] = rgb_hex(c2)
        out["gradient_flags"] = gf
        out["gradient_type"] = GRADIENT_TYPES.get(gf, f"Unknown({gf})")
    elif fill_type == 3:  # Motif
        out["image"] = r.i16()
    return out


def parse_quick_backdrop(data):
    r = Reader(data)
    size = r.u32()
    if size != len(data):
        raise ParseError(f"QuickBackdrop size mismatch: {size} != {len(data)}")
    obs = r.i16()
    col = r.i16()
    w = r.i32()
    h = r.i32()
    shape = parse_shape(r)
    # MMF2 stores Shape as a fixed 22-byte struct (union padded with zeros to 38 bytes total)
    pad = r.read()
    if any(pad):
        raise ParseError(f"QuickBackdrop: non-zero trailing bytes: {pad.hex()}")
    return {
        "obstacle_type": obs,
        "obstacle_type_name": OBSTACLE_TYPES.get(obs, f"Unknown({obs})"),
        "collision_mode": col,
        "collision_mode_name": COLLISION_MODES.get(col, f"Unknown({col})"),
        "width": w,
        "height": h,
        "shape": shape,
    }


def parse_backdrop(data):
    r = Reader(data)
    size = r.i32()
    if size != len(data):
        raise ParseError(f"Backdrop size mismatch: {size} != {len(data)}")
    obs = r.i16()
    col = r.i16()
    w = r.i32()
    h = r.i32()
    image = r.i16()
    r.assert_end("Backdrop")
    return {
        "obstacle_type": obs,
        "obstacle_type_name": OBSTACLE_TYPES.get(obs, f"Unknown({obs})"),
        "collision_mode": col,
        "collision_mode_name": COLLISION_MODES.get(col, f"Unknown({col})"),
        "width": w,
        "height": h,
        "image": image,
    }


def parse_transition(r, start_pos):
    r.seek(start_pos)
    module = r.read(4).decode("ascii", errors="replace")
    name = r.read(4).decode("ascii", errors="replace")
    duration = r.i32()
    flags_raw = r.u32()
    color = r.color()
    name_offset = r.i32()
    param_offset = r.i32()
    param_size = r.i32()
    r.seek(start_pos + name_offset)
    module_file = r.cstr_ansi()
    r.seek(start_pos + param_offset)
    param_data = r.read(param_size)
    return {
        "module": module,
        "name": name,
        "duration_ms": duration,
        "flags_raw": flags_raw,
        "use_color": bool(flags_raw & 1),
        "color": color,
        "color_hex": rgb_hex(color),
        "module_file": module_file,
        "parameter_hex": param_data.hex(),
    }


def parse_movements(r, root_pos):
    r.seek(root_pos)
    count = r.u32()
    entries = []
    for _ in range(count):
        name_ofs = r.i32()
        mvt_id = r.i32()
        data_ofs = r.i32()
        data_size = r.i32()
        entries.append((name_ofs, mvt_id, data_ofs, data_size))

    items = []
    max_end = r.p
    for name_ofs, mvt_id, data_ofs, data_size in entries:
        r.seek(root_pos + data_ofs)
        player = r.i16()
        mtype = r.i16()
        moving_at_start = r.u8()
        r.skip(3)
        direction_at_start = r.i32()
        mtype_name = MOVEMENT_TYPES.get(mtype, f"Unknown({mtype})")
        params = {}
        if mtype == 0:  # Static
            pass
        elif mtype == 1:  # Mouse
            params = {
                "x1": r.i16(),
                "x2": r.i16(),
                "y1": r.i16(),
                "y2": r.i16(),
                "unused_flags": r.i16(),
            }
        elif mtype == 2:  # Race
            params = {
                "speed": r.i16(),
                "acceleration": r.i16(),
                "deceleration": r.i16(),
                "rotation_speed": r.i16(),
                "bounce_factor": r.i16(),
                "angles": r.i16(),
                "reverse_enabled": r.i16(),
            }
        elif mtype == 3:  # EightDirections
            params = {
                "speed": r.i16(),
                "acceleration": r.i16(),
                "deceleration": r.i16(),
                "bounce_factor": r.i16(),
                "directions": r.i32(),
            }
        elif mtype == 4:  # Ball
            params = {
                "speed": r.i16(),
                "randomizer": r.i16(),
                "angles": r.i16(),
                "security": r.i16(),
                "deceleration": r.i16(),
            }
        elif mtype == 5:  # Path
            step_count = r.i16()
            min_speed = r.i16()
            max_speed = r.i16()
            loop = r.u8()
            reposition_at_end = r.u8()
            reverse_at_end = r.u8()
            r.skip(1)
            steps = []
            for _ in range(step_count):
                s_pos = r.p
                r.skip(1)
                s_size = r.u8()
                speed = r.u8()
                direction = r.u8()
                dx = r.i16()
                dy = r.i16()
                cos_v = r.i16() / 16384.0
                sin_v = r.i16() / 16384.0
                length = r.i16()
                pause = r.i16()
                sname = r.cstr() if r.p < s_pos + s_size else ""
                r.seek(s_pos + s_size)
                steps.append({
                    "speed": speed,
                    "direction": direction,
                    "dx": dx,
                    "dy": dy,
                    "cos": cos_v,
                    "sin": sin_v,
                    "length": length,
                    "pause": pause,
                    "name": sname or None,
                })
            params = {
                "min_speed": min_speed,
                "max_speed": max_speed,
                "loop": bool(loop),
                "reposition_at_end": bool(reposition_at_end),
                "reverse_at_end": bool(reverse_at_end),
                "steps": steps,
            }
        elif mtype == 9:  # Platform
            speed = r.i16()
            accel = r.i16()
            decel = r.i16()
            ctrl = r.i16()
            grav = r.i16()
            jump = r.i16()
            params = {
                "speed": speed,
                "acceleration": accel,
                "deceleration": decel,
                "control": ctrl,
                "control_name": PLATFORM_CONTROLS.get(ctrl, f"Unknown({ctrl})"),
                "gravity": grav,
                "jump_strength": jump,
            }
        elif mtype == 14:  # Extension movement
            ext_hdr = r.read(14)
            ext_payload = r.read(max(0, data_size - 12 - 14))
            r.seek(root_pos + name_ofs)
            ext_name = r.cstr()
            params = {
                "extension_id": mvt_id,
                "extension_name": ext_name,
                "header_hex": ext_hdr.hex(),
                "data_hex": ext_payload.hex(),
            }
        else:
            raise ParseError(f"Unsupported movement type {mtype} ({mtype_name})")
        if r.p > max_end:
            max_end = r.p
        directions_at_start = [
            d for d in range(32) if (direction_at_start & 0xFFFFFFFF) & (1 << d)
        ]
        items.append({
            "player": player,
            "type": mtype,
            "type_name": mtype_name,
            "moving_at_start": bool(moving_at_start),
            "direction_at_start": direction_at_start,
            "directions_at_start": directions_at_start,
            "params": params,
        })
    return items, max_end


def parse_animations(r, anim_pos):
    r.seek(anim_pos)
    size = r.u16()
    count = r.u16()
    offsets = [r.u16() for _ in range(count)]
    animations = {}
    for idx, ofs in enumerate(offsets):
        if ofs == 0:
            continue
        dir_base = anim_pos + ofs
        r.seek(dir_base)
        dir_offsets = [r.u16() for _ in range(32)]
        dirs = {}
        for d_idx, d_ofs in enumerate(dir_offsets):
            if d_ofs == 0:
                continue
            r.seek(dir_base + d_ofs)
            min_speed = r.u8()
            max_speed = r.u8()
            if idx in SINGLE_SPEED_ANIMS:
                min_speed = max_speed
            repeat = r.i16()
            back_to = r.i16()
            frame_count = r.u16()
            frames = [r.i16() for _ in range(frame_count)]
            dirs[str(d_idx)] = {
                "direction": d_idx,
                "min_speed": min_speed,
                "max_speed": max_speed,
                "repeat": repeat,
                "back_to": back_to,
                "frames": frames,
            }
        aname = ANIMATION_NAMES[idx] if idx < len(ANIMATION_NAMES) else f"User defined {idx - 11}"
        animations[str(idx)] = {
            "index": idx,
            "name": aname,
            "directions": dirs,
        }
    return animations, anim_pos + size


def parse_counters_visual(r, pos):
    r.seek(pos)
    size = r.u32()
    w = r.u32()
    h = r.u32()
    player = r.u16()
    display_type = r.i16()
    flags = r.u16()
    font = r.u16()
    out = {
        "width": w,
        "height": h,
        "player": player,
        "display_type": display_type,
        "display_type_name": COUNTER_DISPLAY_TYPES.get(display_type, f"Unknown({display_type})"),
        "flags_raw": flags,
        "integer_digits": flags & 0xF,
        "format_float": bool(flags & 0x0200),
        "float_digits": ((flags & 0xF0) >> 4) + 1,
        "use_decimals": bool(flags & 0x0400),
        "decimals": (flags & 0xF000) >> 12,
        "add_nulls": bool(flags & 0x0800),
        "inverse": bool(flags & 0x0100),
        "font": font,
    }
    if display_type == 0:
        pass
    elif display_type in (1, 4):
        nframes = r.u16()
        out["frames"] = [r.i16() for _ in range(nframes)]
    elif display_type in (2, 3, 5):
        out["shape"] = parse_shape(r)
    else:
        raise ParseError(f"Unknown counter display type {display_type}")
    return out, pos + size


def parse_text_object(r, pos):
    r.seek(pos)
    size = r.i32()
    w = r.i32()
    h = r.i32()
    count = r.i32()
    offsets = [r.i32() for _ in range(count)]
    paragraphs = []
    for ofs in offsets:
        r.seek(pos + ofs)
        font = r.u16()
        pflags = r.u16()
        color = r.color()
        val = r.cstr()
        paragraphs.append({
            "font": font,
            "flags_raw": pflags,
            "flags": decode_flags(pflags, PARAGRAPH_FLAGS),
            "color": color,
            "color_hex": rgb_hex(color),
            "value": val,
        })
    return {"width": w, "height": h, "paragraphs": paragraphs}, pos + size


def parse_extension_data_structured(ext_name, raw, unicode_mode):
    """Decode known extension object property blobs (txtblt, kclist, parser, Layer, kcwctrl)."""
    key = (ext_name or "").lower()
    r = Reader(raw, unicode_mode=unicode_mode)
    if key == "txtblt":
        unk0 = r.u32()
        w = r.i16()
        h = r.i16()
        reserved_header = r.read(128 + 4)
        text_raw = r.read(1024)
        nul = text_raw.find(b"\x00")
        text_bytes = text_raw[:nul] if nul != -1 else text_raw
        text_str = text_bytes.decode("latin-1")
        reserved_after_text = r.read(256)
        trans_color = r.color()
        char_w, char_h = r.i32(), r.i32()
        char_sp_x, char_sp_y = r.i32(), r.i32()
        char_offset = r.i32()
        img_w, img_h = r.i32(), r.i32()
        img_off_x, img_off_y = r.i32(), r.i32()
        flags = r.u32()
        tab_width = r.i32()
        image_handle = r.i16()
        charmap_raw = r.read(256)
        cm_nul = charmap_raw.find(b"\x00")
        charmap_bytes = charmap_raw[:cm_nul] if cm_nul != -1 else charmap_raw
        charmap = charmap_bytes.decode("latin-1")
        reserved_after_charmap = r.read(256)
        char_table_pad = r.read(2)
        # 4096-byte per-character table (256 x 4 signed 32-bit ints, 4-byte aligned at offset 1984)
        char_table = [
            [r.i32(), r.i32(), r.i32(), r.i32()]
            for _ in range(256)
        ]
        reserved_after_char_table = r.read(1024)
        margin_left, margin_top, margin_right, margin_bottom = r.i32(), r.i32(), r.i32(), r.i32()
        h_align, v_align = r.i32(), r.i32()
        reserved_after_align = r.read(4)
        anim_type = r.u8()
        anim_type_pad = r.read(3)
        anim_speed = r.i32()
        speed_count = r.i32()
        anim_params = [r.i32() for _ in range(16)]
        options = r.i32()
        p1 = r.i32()
        ball_rect = [r.i32(), r.i32(), r.i32(), r.i32()]
        ball_src = [r.i32(), r.i32()]
        ball_min = [r.i32(), r.i32()]
        ball_max = [r.i32(), r.i32()]
        consumed = r.p
        trailing = r.read(len(raw) - r.p) if r.p < len(raw) else b""
        txtblt_flags = [
            (0, "Transparent"),
            (1, "UseTextFuncs"),
            (2, "DrawVertical"),
            (3, "DebugOn"),
            (4, "DrawCharInterrupt"),
            (5, "WordWrapping"),
            (6, "Multiline"),
            (7, "NoRedraw"),
            (8, "VariableWidth"),
            (10, "EdgeFade"),
            (11, "Callback"),
            (12, "CallbackOnBegin"),
            (13, "CallbackOnEnd"),
            (14, "CallbackOnBeginLine"),
            (15, "CallbackOnEndLine"),
            (16, "CallbackOnChar"),
            (17, "Balloon"),
            (18, "BalloonHInvert"),
            (19, "BalloonKeepScreen"),
        ]
        anim_names = {0: "None", 1: "Marquee", 2: "Sin Wave", 3: "Sin Scroller", 4: "Cos Scroller", 5: "Tan Scroller"}
        align_h = {0: "Left", 1: "Center", 2: "Right"}
        align_v = {0: "Top", 1: "Center", 2: "Bottom"}
        return {
            "kind": "txtblt",
            "unknown_0": unk0,
            "width": w,
            "height": h,
            "reserved_header_hex": reserved_header.hex(),
            "text": text_str,
            "reserved_after_text_hex": reserved_after_text.hex(),
            "transparent_color": trans_color,
            "transparent_color_hex": rgb_hex(trans_color),
            "char_size": [char_w, char_h],
            "char_spacing": [char_sp_x, char_sp_y],
            "char_offset": char_offset,
            "image_size": [img_w, img_h],
            "image_offset": [img_off_x, img_off_y],
            "flags_raw": flags,
            "flags": decode_flags(flags, txtblt_flags),
            "tab_width": tab_width,
            "image": image_handle,
            "character_map": charmap,
            "character_map_hex": charmap_bytes.hex(),
            "reserved_after_charmap_hex": reserved_after_charmap.hex(),
            "char_table_pad_hex": char_table_pad.hex(),
            "char_table": char_table,
            "reserved_after_char_table_hex": reserved_after_char_table.hex(),
            "margins": {"left": margin_left, "top": margin_top, "right": margin_right, "bottom": margin_bottom},
            "horizontal_align": align_h.get(h_align, h_align),
            "vertical_align": align_v.get(v_align, v_align),
            "reserved_after_align_hex": reserved_after_align.hex(),
            "animation_type": anim_type,
            "animation_type_name": anim_names.get(anim_type, f"Unknown({anim_type})"),
            "anim_type_pad_hex": anim_type_pad.hex(),
            "animation_speed": anim_speed,
            "speed_count": speed_count,
            "animation_params": anim_params,
            "options": options,
            "p1": p1,
            "balloon": {
                "rect": ball_rect,
                "source": ball_src,
                "min": ball_min,
                "max": ball_max,
            },
            "trailing_hex": trailing.hex(),
            "consumed_bytes": consumed,
            "total_bytes": len(raw),
        }
    elif key == "kclist":
        w = r.i16()
        h = r.i16()
        font = parse_logfont(r, old=not unicode_mode)
        font_color = r.color()
        style_str = r.cstr_ansi(40)
        r.skip(16 * 4)
        back_color = r.color()
        flags = r.u32()
        line_count = r.u16()
        one_based = r.i32()
        r.skip(12)
        lines = [r.cstr() for _ in range(line_count)]
        consumed = r.p
        trailing = raw[consumed:]
        list_flags = [
            (0, "FreeFlag"),
            (1, "VerticalScrollbar"),
            (2, "Sort"),
            (3, "Border"),
            (4, "HideOnStart"),
            (5, "SystemColor"),
            (6, "3DLook"),
            (7, "ScrollToNewline"),
        ]
        res = {
            "kind": "kclist",
            "width": w,
            "height": h,
            "font": font,
            "font_color": font_color,
            "font_color_hex": rgb_hex(font_color),
            "back_color": back_color,
            "back_color_hex": rgb_hex(back_color),
            "flags_raw": flags,
            "flags": decode_flags(flags, list_flags),
            "one_based_index": one_based == 1,
            "lines": lines,
            "consumed_bytes": consumed,
            "total_bytes": len(raw),
        }
        if trailing:
            res["trailing_hex"] = trailing.hex()
        return res
    elif key == "parser":
        r.skip(4)
        val = r.cstr_ansi(1025)
        case_sensitive = r.i16() != 0
        wildcard_search = r.i16() != 0
        consumed = r.p
        trailing = raw[consumed:]
        res = {
            "kind": "parser",
            "initial_string": val,
            "case_sensitive": case_sensitive,
            "wildcard_search": wildcard_search,
            "consumed_bytes": consumed,
            "total_bytes": len(raw),
        }
        if trailing:
            res["trailing_hex"] = trailing.hex()
        return res
    elif key in ("layer", "kcwctrl"):
        return {
            "kind": key,
            "raw_hex": raw.hex(),
            "total_bytes": len(raw),
        }
    return None


def parse_object_common(data, object_type, unicode_mode, ext_by_type):
    r = Reader(data, unicode_mode=unicode_mode)
    size = r.i32()
    if size != len(data):
        raise ParseError(f"ObjectCommon size mismatch: {size} != {len(data)}")

    # Classic MMF2 (build < 284) ObjectCommon header layout
    movements_ofs = r.i16()
    animations_ofs = r.i16()
    version = r.i16()
    counter_ofs = r.i16()
    system_obj_ofs = r.i16()
    r.skip(2)  # free
    flags_raw = r.u32()

    qualifiers = []
    q_end = r.p + 16
    for _ in range(8):
        q = r.i16()
        if q == -1:
            break
        qualifiers.append(q)
    r.seek(q_end)

    ext_ofs = r.i16()
    values_ofs = r.i16()
    strings_ofs = r.i16()
    new_flags_raw = r.u16()
    prefs_raw = r.u16()
    identifier = r.i32()
    back_color = r.color()
    fade_in_ofs = r.i32()
    fade_out_ofs = r.i32()

    out = {
        "version": version,
        "flags_raw": flags_raw,
        "flags": decode_flags(flags_raw, OBJ_COMMON_FLAGS),
        "new_flags_raw": new_flags_raw,
        "new_flags": decode_flags(new_flags_raw, OBJ_COMMON_NEW_FLAGS),
        "preferences_raw": prefs_raw,
        "preferences": decode_flags(prefs_raw, OBJ_COMMON_PREFS),
        "qualifiers": [
            {"id": q, "name": QUALIFIER_NAMES.get(q, f"Qualifier_{q}")}
            for q in qualifiers
        ],
        "identifier": identifier,
        "back_color": back_color,
        "back_color_hex": rgb_hex(back_color),
    }

    if movements_ofs != 0:
        mvts, _ = parse_movements(r, movements_ofs)
        out["movements"] = mvts

    if values_ofs != 0:
        r.seek(values_ofs)
        vcount = r.u16()
        out["alterable_values"] = [r.i32() for _ in range(vcount)]
        if r.p + 4 <= len(data):
            out["alterable_flags"] = r.u32()

    if strings_ofs != 0:
        r.seek(strings_ofs)
        scount = r.u16()
        out["alterable_strings"] = [r.cstr() for _ in range(scount)]

    if animations_ofs != 0:
        anims, _ = parse_animations(r, animations_ofs)
        out["animations"] = anims

    if counter_ofs != 0:
        r.seek(counter_ofs)
        csize = r.i16()
        out["counter"] = {
            "initial": r.i32(),
            "minimum": r.i32(),
            "maximum": r.i32(),
        }

    if ext_ofs != 0:
        r.seek(ext_ofs)
        total_ext_size = r.i32()
        max_size = r.i32()
        ext_version = r.i32()
        ext_id = r.i32()
        ext_private = r.i32()
        payload_size = total_ext_size - 20
        ext_payload = r.read(payload_size) if payload_size > 0 else b""
        ext_info = ext_by_type.get(object_type)
        ext_name = ext_info["name"] if ext_info else None
        ext_out = {
            "extension_name": ext_name,
            "version": ext_version,
            "id": ext_id,
            "private": ext_private,
            "max_size": max_size,
            "data_size": len(ext_payload),
            "data_sha256": sha256_hex(ext_payload),
            "data_hex": ext_payload.hex(),
        }
        decoded_ext = parse_extension_data_structured(ext_name, ext_payload, unicode_mode)
        if decoded_ext is not None:
            ext_out["decoded"] = decoded_ext
        out["extension"] = ext_out

    if fade_in_ofs != 0:
        out["fade_in"] = parse_transition(r, fade_in_ofs)

    if fade_out_ofs != 0:
        out["fade_out"] = parse_transition(r, fade_out_ofs)

    if system_obj_ofs != 0:
        if object_type in (3, 4):  # Text / Question
            txt, _ = parse_text_object(r, system_obj_ofs)
            out["text"] = txt
        elif object_type in (5, 6, 7):  # Score / Lives / Counter
            cnt, _ = parse_counters_visual(r, system_obj_ofs)
            out["counters"] = cnt
        else:
            raise ParseError(f"Unhandled system_obj_ofs for object_type={object_type}")

    return out


def parse_frame_items(data, unicode_mode, ext_by_type):
    r = Reader(data, unicode_mode=unicode_mode)
    count = r.u32()
    objects = []
    for _ in range(count):
        subchunks = read_chunk_list(r)
        hdr = None
        name = None
        props_raw = None
        effects = None
        sub_inventory = []
        for ch in subchunks:
            cid = ch["id"]
            if cid == 17476:  # OBJINFOHEADER
                hr = Reader(ch["data"])
                handle = hr.i16()
                obj_type = hr.i16()
                oflags = hr.u16()
                reserved = hr.i16()
                ink_raw = hr.u32()
                ink_param = hr.u32()
                hr.assert_end("ObjectHeader")
                ink_effect = ink_raw & 0xFFFF
                hdr = {
                    "handle": handle,
                    "object_type": obj_type,
                    "object_type_name": (
                        ext_by_type[obj_type]["name"]
                        if obj_type in ext_by_type
                        else OBJECT_TYPES.get(obj_type, f"Extension({obj_type})")
                    ),
                    "is_extension": obj_type >= EXTENSION_BASE,
                    "flags_raw": oflags,
                    "flags": decode_flags(oflags, OBJ_HEADER_FLAGS),
                    "reserved": reserved,
                    "ink_effect_raw": ink_raw,
                    "ink_effect": ink_effect,
                    "ink_effect_name": INK_EFFECTS.get(ink_effect, f"Unknown({ink_effect})"),
                    "transparent": bool(ink_raw & (1 << 28)),
                    "antialias": bool(ink_raw & (1 << 29)),
                    "ink_effect_param": ink_param,
                }
                ch["decoded"] = True
            elif cid == 17477:  # OBJINFONAME
                name = parse_string_chunk(ch["data"], unicode_mode)
                ch["decoded"] = True
            elif cid == 17478:  # OBJECTSCOMMON
                props_raw = ch["data"]
                ch["decoded"] = True
            elif cid == 17480:  # OBJECTEFFECTS
                er = Reader(ch["data"])
                shader_id = er.u32()
                ecount = er.u32()
                eparams = [er.read(4).hex() for _ in range(ecount)]
                er.assert_end("ObjectEffects")
                effects = {"shader_id": shader_id, "params": eparams}
                ch["decoded"] = True
            elif cid == CHUNK_LAST:
                ch["decoded"] = True
            sub_inventory.append({
                "id": ch["id"],
                "hex_id": ch["hex_id"],
                "name": ch["name"],
                "flags": ch["flags"],
                "size": ch["size"],
                "decoded": ch["decoded"],
                "sha256": ch["sha256"],
            })

        if hdr is None or props_raw is None:
            raise ParseError("ObjectInfo missing header or properties chunk")

        ot = hdr["object_type"]
        if ot == 0:
            props = parse_quick_backdrop(props_raw)
        elif ot == 1:
            props = parse_backdrop(props_raw)
        else:
            props = parse_object_common(props_raw, ot, unicode_mode, ext_by_type)

        obj = dict(hdr)
        obj["name"] = name or ""
        obj["properties"] = props
        if effects is not None:
            obj["effects"] = effects
        obj["chunks"] = sub_inventory
        objects.append(obj)

    r.assert_end("FrameItems")
    return objects


# --------------------------------------------------------------------------- Images, Sounds, Fonts

def row_pad_pixels(width, point_size, align_bytes=2):
    rem = (width * point_size) % align_bytes
    if rem == 0:
        return 0
    pad_bytes = align_bytes - rem
    return int(math.ceil(pad_bytes / float(point_size)))


def decode_pixel(data, pos, mode):
    if mode == 4:  # 24-bit BGR
        b = data[pos]
        g = data[pos + 1]
        red = data[pos + 2]
        return red, g, b
    elif mode == 7:  # 16-bit 565
        v = data[pos] | (data[pos + 1] << 8)
        red = ((v & 0xF800) >> 11) << 3
        g = ((v & 0x07E0) >> 5) << 2
        b = (v & 0x001F) << 3
        return red, g, b
    elif mode == 6:  # 15-bit 555
        v = data[pos] | (data[pos + 1] << 8)
        red = ((v & 0x7C00) >> 10) << 3
        g = ((v & 0x03E0) >> 5) << 3
        b = (v & 0x001F) << 3
        return red, g, b
    elif mode in (2, 3):  # indexed
        return data[pos]
    else:
        raise ParseError(f"Unsupported image graphicMode: {mode}")


def point_size_for_mode(mode):
    if mode == 4:
        return 3
    if mode in (6, 7):
        return 2
    if mode in (2, 3):
        return 1
    raise ParseError(f"Unsupported image graphicMode: {mode}")


def decode_image_pixels(raw, width, height, mode, flags, transparent, palette=None):
    psize = point_size_for_mode(mode)
    pad_px = row_pad_pixels(width, psize, 2)
    is_rle = bool(flags["RLE"] or flags["RLEW"] or flags["RLET"])
    indexed = mode in (2, 3)

    rgba = bytearray(width * height * 4)
    tr, tg, tb = transparent

    def put_px(idx, val):
        if indexed:
            if palette is None:
                raise ParseError("Indexed image requires frame palette")
            r, g, b = palette[val]
        else:
            r, g, b = val
        a = 0 if (not flags["Alpha"] and r == tr and g == tg and b == tb) else 255
        o = idx * 4
        rgba[o] = r
        rgba[o + 1] = g
        rgba[o + 2] = b
        rgba[o + 3] = a

    if is_rle:
        pos = 0
        out_i = 0
        grid_pos = 0
        row_span = width + pad_px
        while True:
            cmd = raw[pos]
            pos += 1
            if cmd == 0:
                break
            if cmd > 128:
                run = cmd - 128
                for _ in range(run):
                    if grid_pos % row_span < width:
                        put_px(out_i, decode_pixel(raw, pos, mode))
                        out_i += 1
                    grid_pos += 1
                    pos += psize
            else:
                val = decode_pixel(raw, pos, mode)
                for _ in range(cmd):
                    if grid_pos % row_span < width:
                        put_px(out_i, val)
                        out_i += 1
                    grid_pos += 1
                pos += psize
        if out_i != width * height:
            raise ParseError(f"RLE decoded {out_i} pixels, expected {width * height}")
        color_bytes_read = pos
    else:
        pos = 0
        out_i = 0
        for _ in range(height):
            for _ in range(width):
                put_px(out_i, decode_pixel(raw, pos, mode))
                out_i += 1
                pos += psize
            pos += pad_px * psize
        color_bytes_read = pos

    if flags["Alpha"]:
        a_pad = (4 - (width % 4)) % 4
        apos = color_bytes_read
        out_i = 0
        for _ in range(height):
            for _ in range(width):
                rgba[out_i * 4 + 3] = raw[apos]
                apos += 1
                out_i += 1
            apos += a_pad
        if apos != len(raw):
            raise ParseError(f"Alpha decode consumed {apos}/{len(raw)} bytes")
    else:
        if color_bytes_read != len(raw):
            # Allow trailing zero padding if any, otherwise raise
            tail = raw[color_bytes_read:]
            if any(tail):
                raise ParseError(
                    f"Image decode left {len(tail)} non-zero trailing bytes ({color_bytes_read}/{len(raw)})"
                )

    return bytes(rgba)


def parse_image_bank(data, offsets, default_palette=None):
    r = Reader(data)
    count = r.u32()
    images = []
    for idx in range(count):
        item_pos = r.p
        handle = r.i32()
        dec = r.zlib_stream()
        ir = Reader(dec)
        checksum = ir.i32()
        references = ir.i32()
        data_size = ir.u32()
        width = ir.i16()
        height = ir.i16()
        graphic_mode = ir.u8()
        flags_raw = ir.u8()
        flags = decode_flags(flags_raw, IMAGE_FLAGS)
        not_used = ir.u16()
        x_hotspot = ir.i16()
        y_hotspot = ir.i16()
        action_x = ir.i16()
        action_y = ir.i16()
        transparent = ir.color()

        if flags["LZX"]:
            uncomp_len = ir.u32()
            comp_blob = ir.read()
            raw_pixels = zlib.decompress(comp_blob)
            if len(raw_pixels) != uncomp_len:
                raise ParseError(f"Image {handle} LZX length mismatch: {len(raw_pixels)} != {uncomp_len}")
        else:
            raw_pixels = ir.read(data_size)
            ir.assert_end(f"Image {handle}")

        rgba = decode_image_pixels(raw_pixels, width, height, graphic_mode, flags, transparent, default_palette)
        images.append({
            "handle": handle,
            "width": width,
            "height": height,
            "graphic_mode": graphic_mode,
            "graphic_mode_name": GRAPHIC_MODES.get(graphic_mode, f"Unknown({graphic_mode})"),
            "flags_raw": flags_raw,
            "flags": flags,
            "has_alpha": flags["Alpha"],
            "x_hotspot": x_hotspot,
            "y_hotspot": y_hotspot,
            "action_x": action_x,
            "action_y": action_y,
            "transparent_color": transparent,
            "transparent_color_hex": rgb_hex(transparent),
            "checksum": checksum,
            "references": references,
            "offset": offsets[handle] if offsets and 0 <= handle < len(offsets) else item_pos,
            "rgba": rgba,
        })
    r.assert_end("ImageBank")
    return images


def detect_sound_format(blob):
    if blob[:4] == b"RIFF":
        return "WAV", ".wav"
    if blob[:4] == b"OggS":
        return "OGG", ".ogg"
    if blob[:4] == b"FORM" or blob[:4] == b"AIFF":
        return "AIFF", ".aiff"
    if blob[:4] == b"MThd":
        return "MIDI", ".mid"
    if blob[:3] == b"ID3" or (len(blob) >= 2 and blob[0] == 0xFF and (blob[1] & 0xE0) == 0xE0):
        return "MP3", ".mp3"
    return "MOD", ".mod"


def parse_sound_bank(data, offsets, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    count = r.u32()
    sounds = []
    for idx in range(count):
        item_pos = r.p
        handle = r.u32()
        checksum = r.i32()
        references = r.i32()
        dec_len = r.u32()
        flags_raw = r.u32()
        flags = decode_flags(flags_raw, SOUND_FLAGS)
        reserved = r.i32()
        name_len = r.u32()
        if not flags["PlayFromDisk"]:
            comp_size = r.u32()
            payload = zlib.decompress(r.read(comp_size))
        else:
            payload = r.read(dec_len)
        if len(payload) != dec_len:
            raise ParseError(f"Sound {handle} decompressed length mismatch: {len(payload)} != {dec_len}")
        pr = Reader(payload, unicode_mode=unicode_mode)
        name = pr.cstr(name_len)
        audio_bytes = pr.read()
        fmt, ext = detect_sound_format(audio_bytes)
        sounds.append({
            "handle": handle,
            "name": name,
            "format": fmt,
            "ext": ext,
            "flags_raw": flags_raw,
            "flags": flags,
            "checksum": checksum,
            "references": references,
            "size": len(audio_bytes),
            "sha256": sha256_hex(audio_bytes),
            "offset": offsets[handle] if offsets and 0 <= handle < len(offsets) else item_pos,
            "bytes": audio_bytes,
        })
    r.assert_end("SoundBank")
    return sounds


def parse_font_bank(data, offsets, unicode_mode):
    r = Reader(data, unicode_mode=unicode_mode)
    count = r.u32()
    fonts = []
    for idx in range(count):
        item_pos = r.p
        handle = r.u32()
        dec = r.zlib_stream()
        fr = Reader(dec, unicode_mode=unicode_mode)
        checksum = fr.i32()
        references = fr.i32()
        size = fr.i32()
        lf = parse_logfont(fr, old=False)
        fr.assert_end(f"Font {handle}")
        fonts.append({
            "handle": handle,
            "checksum": checksum,
            "references": references,
            "offset": offsets[handle] if offsets and 0 <= handle < len(offsets) else item_pos,
            "logfont": lf,
        })
    r.assert_end("FontBank")
    return fonts


# --------------------------------------------------------------------------- Events

def resolve_object_label(obj_type, obj_info, obj_by_handle, ext_by_type, qualifier_map=None):
    if obj_type < 0:
        if obj_type == -7:
            return f"Player {obj_info + 1}"
        return OBJECT_TYPES.get(obj_type, f"System({obj_type})")
    if obj_info is not None and (obj_info & 0x8000):
        qid = obj_info & 0x7FF
        qname = QUALIFIER_NAMES.get(qid, f"Qualifier_{qid}")
        return f"Group.{qname}"
    if obj_info is not None and obj_info in obj_by_handle:
        return obj_by_handle[obj_info]["name"] or f"Obj#{obj_info}"
    if obj_type >= EXTENSION_BASE and obj_type in ext_by_type:
        return ext_by_type[obj_type]["name"]
    return OBJECT_TYPES.get(obj_type, f"Type({obj_type})")


def lookup_ace_name(kind, obj_type, num, ext_by_type):
    if kind == "condition":
        if obj_type in COND_SYSTEM and num in COND_SYSTEM[obj_type]:
            return COND_SYSTEM[obj_type][num]
        if obj_type >= 2 and num in COND_COMMON:
            return COND_COMMON[num]
        if obj_type >= EXTENSION_BASE and num <= -81:
            ext = ext_by_type.get(obj_type)
            if ext:
                ext_num = -num - 80 - 1
                tbl = EXT_ACES.get(ext["name"].lower(), {}).get("conditions", {})
                if ext_num in tbl:
                    return tbl[ext_num]
                return f"{ext['name']}:Cond#{ext_num}"
        return f"Cond({obj_type},{num})"
    elif kind == "action":
        if obj_type in ACT_SYSTEM and num in ACT_SYSTEM[obj_type]:
            return ACT_SYSTEM[obj_type][num]
        if obj_type >= 2 and num in ACT_COMMON:
            return ACT_COMMON[num]
        if obj_type >= EXTENSION_BASE and num >= 80:
            ext = ext_by_type.get(obj_type)
            if ext:
                ext_num = num - 80
                tbl = EXT_ACES.get(ext["name"].lower(), {}).get("actions", {})
                if ext_num in tbl:
                    return tbl[ext_num]
                return f"{ext['name']}:Act#{ext_num}"
        return f"Act({obj_type},{num})"
    elif kind == "expression":
        if obj_type in EXPR_SYSTEM and num in EXPR_SYSTEM[obj_type]:
            return EXPR_SYSTEM[obj_type][num]
        if obj_type >= 2 and num in EXPR_COMMON:
            return EXPR_COMMON[num]
        if obj_type >= EXTENSION_BASE and num >= 80:
            ext = ext_by_type.get(obj_type)
            if ext:
                ext_num = num - 80
                tbl = EXT_ACES.get(ext["name"].lower(), {}).get("expressions", {})
                if ext_num in tbl:
                    return tbl[ext_num]
                return f"{ext['name']}:Expr#{ext_num}"
        return f"Expr({obj_type},{num})"
    raise ValueError(kind)


def alt_value_label(idx):
    if 0 <= idx < 26:
        return f"Alterable Value {chr(ord('A') + idx)}"
    return f"Alterable Value {idx}"


def alt_string_label(idx):
    if 0 <= idx < 26:
        return f"Alterable String {chr(ord('A') + idx)}"
    return f"Alterable String {idx}"


def global_value_label(idx):
    if 0 <= idx < 26:
        return f"Global Value {chr(ord('A') + idx)}"
    return f"Global Value {idx + 1}"


def global_string_label(idx):
    if 0 <= idx < 26:
        return f"Global String {chr(ord('A') + idx)}"
    return f"Global String {idx + 1}"


def parse_expression_tokens(r, obj_by_handle, ext_by_type):
    tokens = []
    while True:
        start = r.p
        obj_type = r.i16()
        num = r.i16()
        if obj_type == 0 and num == 0:
            tokens.append({"object_type": 0, "num": 0, "name": "End"})
            break
        size = r.u16()
        tok = {
            "object_type": obj_type,
            "num": num,
            "name": lookup_ace_name("expression", obj_type, num, ext_by_type),
        }
        if obj_type == -1 and num == 0:
            tok["value"] = r.i32()
        elif obj_type == -1 and num == 3:
            tok["value"] = r.cstr()
        elif obj_type == -1 and num == 23:
            tok["value"] = r.f64()
            tok["float_value"] = r.f32()
        elif obj_type == -1 and num in (24, 50):
            r.skip(4)  # unused oi & oilist
            tok["index"] = r.i16()
        elif obj_type >= 2 or obj_type == -7:
            oi = r.u16()
            oil = r.i16()
            tok["object_info"] = oi
            tok["object_info_list"] = oil
            tok["object_name"] = resolve_object_label(obj_type, oi, obj_by_handle, ext_by_type)
            if obj_type >= 2 and num in (16, 19):
                tok["index"] = r.i16()

        if r.p > start + size:
            raise ParseError(f"Expression token overrun: {r.p} > {start + size} ({tok})")
        pad = r.read(start + size - r.p)
        # Allow string alignment pad (up to 3 zero bytes)
        if len(pad) > 3 or any(pad):
            # Some extensions include extra fixed metadata in expression tokens — preserve it!
            tok["extra_hex"] = pad.hex()
        tokens.append(tok)
    return tokens


def format_expression(tokens):
    """Turn an MMF2 expression token list into readable infix expression text."""
    parts = []
    n = len(tokens)
    for i, t in enumerate(tokens):
        ot = t["object_type"]
        num = t["num"]
        name = t["name"]
        if ot == 0 and num == 0:
            break
        if ot == 0 and num in EXPR_OP_SYMBOLS:
            parts.append(f" {EXPR_OP_SYMBOLS[num]} ")
        elif ot == -1 and num == -1:
            parts.append("(")
        elif ot == -1 and num == -2:
            parts.append(")")
        elif ot == -1 and num == -3:
            parts.append(", ")
        elif ot == -1 and num == 0:
            parts.append(str(t["value"]))
        elif ot == -1 and num == 23:
            parts.append(repr(t["value"]))
        elif ot == -1 and num == 3:
            parts.append(json.dumps(t["value"], ensure_ascii=False))
        elif ot == -1 and num == 24:
            parts.append(global_value_label(t["index"]))
        elif ot == -1 and num == 50:
            parts.append(global_string_label(t["index"]))
        elif ot == -1 and num == 47:
            parts.append("NewLine$")
        else:
            # Determine if this token takes parenthesized arguments:
            # In MMF2 bytecode, functions with args are followed directly by args + EndParenthesis (NO opening Parenthesis!)
            # Look ahead to see if there's an unmatched EndParenthesis for this function, or check known 0-arg vs N-arg.
            # Actually, in MMF2 bytecode:
            # - Opening '(' for a function call is IMPLICIT in the function token itself!
            # - Only explicit grouping parentheses emit (-1, -1) 'Parenthesis'.
            # - Arguments end with (-1, -2) 'EndParenthesis' and are separated by (-1, -3) 'Virgule'.
            if ot >= 2 or ot == -7:
                oname = t.get("object_name", f"Obj#{t.get('object_info')}")
                if ot >= 2 and num == 16:
                    parts.append(f"{alt_value_label(t['index'])}({oname})")
                    continue
                elif ot >= 2 and num == 19:
                    parts.append(f"{alt_string_label(t['index'])}({oname})")
                    continue
                call_str = f"{name}({oname}"
                # Does this expression take extra args after object? Check if next token is NOT an operator/End/EndParen/Virgule
                nxt = tokens[i + 1] if i + 1 < n else None
                takes_args = _expr_takes_args(ot, num, name, nxt)
                if takes_args:
                    parts.append(f"{call_str}, ")
                else:
                    parts.append(f"{call_str})")
            else:
                nxt = tokens[i + 1] if i + 1 < n else None
                if _expr_takes_args(ot, num, name, nxt):
                    parts.append(f"{name}(")
                else:
                    parts.append(name)
    return "".join(parts)


# Functions in MMF2 that consume arguments terminated by an EndParenthesis token (no explicit opening Parenthesis token)
ZERO_ARG_SYS_EXPRS = {
    (-7, 0), (-7, 1), (-7, 2), (-7, 4),
    (-6, 0), (-6, 1), (-6, 2),
    (-5, 0),
    (-4, 0), (-4, 1), (-4, 2), (-4, 3), (-4, 4), (-4, 5),
    (-3, 0), (-3, 1), (-3, 2), (-3, 3), (-3, 4), (-3, 5), (-3, 6), (-3, 7), (-3, 8),
    (-3, 10), (-3, 11), (-3, 12), (-3, 13), (-3, 14), (-3, 15), (-3, 16), (-3, 17),
    (-2, 0), (-2, 3),
    (-1, 6), (-1, 7), (-1, 8), (-1, 9), (-1, 36), (-1, 38), (-1, 47), (-1, 55), (-1, 56), (-1, 60), (-1, 61),
}

ARG_COMMON_EXPRS = {13, 30, 31, 32, 33}  # GetFlag(n), AlterableValueIndex(n), AlterableStringIndex(n), Distance, Angle


def _expr_takes_args(ot, num, name, nxt):
    if nxt is None:
        return False
    n_ot, n_num = nxt["object_type"], nxt["num"]
    # If next token is End, binary operator, EndParenthesis, or Virgule, definitely 0-arg!
    if n_ot == 0:
        return False
    if n_ot == -1 and n_num in (-2, -3):
        return False
    if (ot, num) in ZERO_ARG_SYS_EXPRS:
        return False
    if ot >= 2 and num < 80:
        return num in ARG_COMMON_EXPRS
    # Otherwise, a token followed directly by an operand/value/subexpr MUST be a function whose '(' is implicit
    return True


def parse_position_param(r, obj_by_handle, ext_by_type):
    oi_parent = r.u16()
    flags_raw = r.u16()
    x = r.i16()
    y = r.i16()
    slope = r.i16()
    angle = r.i16()
    direction = r.i32()
    type_parent = r.i16()
    oi_list = r.i16()
    layer = r.i16()
    parent_name = None
    if oi_parent != 0xFFFF:
        parent_name = resolve_object_label(type_parent, oi_parent, obj_by_handle, ext_by_type)
    return {
        "object_info_parent": oi_parent,
        "parent_name": parent_name,
        "type_parent": type_parent,
        "object_info_list": oi_list,
        "flags_raw": flags_raw,
        "flags": decode_flags(flags_raw, POSITION_PARAM_FLAGS),
        "x": x,
        "y": y,
        "slope": slope,
        "angle": angle,
        "direction": direction,
        "layer": layer,
    }


def parse_parameter(r, obj_by_handle, ext_by_type):
    start = r.p
    size = r.i16()
    code = r.i16()
    kind = PARAM_KINDS.get(code)
    if kind is None:
        raise ParseError(f"Unknown parameter code {code} (size={size})")
    p = {
        "code": code,
        "code_name": PARAM_NAMES.get(code, f"PARAM_{code}"),
    }
    if kind == "object":
        oil = r.i16()
        oi = r.u16()
        ot = r.i16()
        p.update({
            "object_info_list": oil,
            "object_info": oi,
            "object_type": ot,
            "object_name": resolve_object_label(ot, oi, obj_by_handle, ext_by_type),
        })
    elif kind == "time":
        p["timer_ms"] = r.i32()
        p["loops"] = r.i32()
    elif kind == "short":
        val = r.i16()
        p["value"] = val
        if code == 50:
            p["label"] = alt_value_label(val)
        elif code == 61:
            p["label"] = alt_string_label(val)
        elif code == 49:
            p["label"] = global_value_label(val)
        elif code == 58:
            p["label"] = global_string_label(val)
        elif code == 10:
            # Animation parameter: short index + optional animation name string
            if r.p < start + size:
                aname = r.cstr(start + size - r.p)
                if aname:
                    p["animation_name"] = aname
            elif 0 <= val < len(ANIMATION_NAMES):
                p["animation_name"] = ANIMATION_NAMES[val]
    elif kind == "int":
        p["value"] = r.i32()
    elif kind == "sample":
        handle = r.i16()
        sflags = r.u16()
        sname = r.cstr()
        p.update({
            "handle": handle,
            "flags_raw": sflags,
            "flags": decode_flags(sflags, SAMPLE_PARAM_FLAGS),
            "name": sname,
        })
    elif kind == "create":
        pos = parse_position_param(r, obj_by_handle, ext_by_type)
        obj_inst = r.u16()
        oi = r.u16()
        free = r.read(4)
        p.update({
            "position": pos,
            "object_instance": obj_inst,
            "object_info": oi,
            "object_name": obj_by_handle[oi]["name"] if oi in obj_by_handle else f"Obj#{oi}",
        })
    elif kind == "every":
        p["delay_ms"] = r.i32()
        p["compteur"] = r.i32()
    elif kind == "key":
        k = r.i16()
        p["key"] = k
        p["key_name"] = key_name(k)
    elif kind == "expression":
        cmp_op = r.i16()
        tokens = parse_expression_tokens(r, obj_by_handle, ext_by_type)
        p["comparison"] = cmp_op
        if code in (23, 46):
            p["comparison_op"] = COMPARISON_OPS.get(cmp_op, f"Op({cmp_op})")
        p["tokens"] = tokens
        p["text"] = format_expression(tokens)
    elif kind == "position":
        p["position"] = parse_position_param(r, obj_by_handle, ext_by_type)
    elif kind == "shoot":
        pos = parse_position_param(r, obj_by_handle, ext_by_type)
        obj_inst = r.u16()
        oi = r.u16()
        r.skip(4)
        speed = r.i16()
        p.update({
            "position": pos,
            "object_instance": obj_inst,
            "object_info": oi,
            "object_name": obj_by_handle[oi]["name"] if oi in obj_by_handle else f"Obj#{oi}",
            "shoot_speed": speed,
        })
    elif kind == "zone":
        p.update({"x1": r.i16(), "y1": r.i16(), "x2": r.i16(), "y2": r.i16()})
    elif kind == "colour":
        c = r.color()
        p["color"] = c
        p["color_hex"] = rgb_hex(c)
    elif kind == "click":
        btn = r.u8()
        dbl = bool(r.u8())
        p["button"] = btn
        p["button_name"] = CLICK_BUTTONS.get(btn, f"Button({btn})")
        p["double"] = dbl
    elif kind == "program":
        pflags = r.u16()
        fname = r.cstr_ansi(260)
        cmd = r.cstr()
        p.update({
            "flags_raw": pflags,
            "flags": decode_flags(pflags, PROGRAM_PARAM_FLAGS),
            "filename": fname,
            "command": cmd,
        })
    elif kind == "remark":
        lf = parse_logfont(r, old=True)
        fc = r.color()
        bc = r.color()
        z = r.i16()
        rid = r.u32()
        p.update({
            "font": lf,
            "font_color": fc,
            "back_color": bc,
            "id": rid,
        })
    elif kind == "group":
        gflags = r.u16()
        gid = r.u16()
        gname = r.cstr(96)
        gpass = r.i32()
        p.update({
            "flags_raw": gflags,
            "flags": decode_flags(gflags, GROUP_PARAM_FLAGS),
            "id": gid,
            "name": gname,
            "password_hash": gpass,
        })
    elif kind == "group_pointer":
        ptr = r.i32()
        gid = r.i16()
        p["pointer"] = ptr
        p["id"] = gid
    elif kind in ("filename", "string"):
        p["value"] = r.cstr()
    elif kind == "compare_time":
        t = r.i32()
        loops = r.i32()
        cmp_op = r.i16()
        p.update({
            "timer_ms": t,
            "loops": loops,
            "comparison": cmp_op,
            "comparison_op": COMPARISON_OPS.get(cmp_op, f"Op({cmp_op})"),
        })
    elif kind == "two_shorts":
        p["value1"] = r.i16()
        p["value2"] = r.i16()
    elif kind == "extension":
        esize = r.i16()
        etype = r.i16()
        ecode = r.i16()
        edata = r.read(esize - 6)
        p.update({"ext_type": etype, "ext_code": ecode, "data_hex": edata.hex()})
    else:
        raise ParseError(f"Unhandled parameter kind: {kind}")

    if r.p > start + size:
        raise ParseError(f"Parameter overrun: {r.p} > {start + size} ({p})")
    rem = r.read(start + size - r.p)
    # Fixed-size param slots (e.g. PARAM_ALTVALUE=50) may have trailing zero padding;
    # string/filename/group/sample buffers may also carry unused fixed-buffer bytes after NUL.
    if rem and kind not in ("filename", "string", "group", "sample"):
        if any(rem):
            raise ParseError(f"Unexpected non-zero trailing bytes in parameter code={code} ({kind}): {rem.hex()}")
    return p


def parse_events(data, unicode_mode, obj_by_handle, ext_by_type):
    r = Reader(data, unicode_mode=unicode_mode)
    max_objects = None
    max_object_info = None
    number_of_players = None
    number_of_conditions = []
    qualifiers = []
    event_groups = []

    while True:
        tag = r.read(4)
        if tag == b"ER>>":
            max_objects = max(300, r.i16())
            max_object_info = r.i16()
            number_of_players = r.i16()
            number_of_conditions = [r.i16() for _ in range(17)]
            qcount = r.i16()
            for _ in range(qcount):
                qoi = r.u16()
                qtype = r.i16()
                qid = qoi & 0x7FF
                members = []
                for oh, o in obj_by_handle.items():
                    if o["object_type"] == qtype:
                        qs = o["properties"].get("qualifiers", [])
                        if any(q["id"] == qid for q in qs):
                            members.append({"handle": oh, "name": o["name"]})
                qualifiers.append({
                    "object_info": qoi,
                    "object_type": qtype,
                    "qualifier_id": qid,
                    "name": QUALIFIER_NAMES.get(qid, f"Qualifier_{qid}"),
                    "members": members,
                })
        elif tag == b"ERes":
            _es_size = r.i32()
        elif tag == b"ERev":
            ev_size = r.i32()
            end_pos = r.p + ev_size
            while r.p < end_pos:
                g_start = r.p
                g_size = -r.i16()
                if g_size <= 0:
                    raise ParseError(f"Invalid EventGroup size {g_size} at {g_start}")
                n_cond = r.u8()
                n_act = r.u8()
                g_flags_raw = r.u16()
                is_restricted = r.i16()
                restrict_cpt = r.i16()
                identifier = r.i16()
                undo = r.i16()

                conds = []
                for _ in range(n_cond):
                    c_start = r.p
                    c_size = r.u16()
                    ot = r.i16()
                    num = r.i16()
                    oi = r.u16()
                    oil = r.i16()
                    cflags_raw = r.u8()
                    coflags_raw = r.u8()
                    n_params = r.u8()
                    def_type = r.u8()
                    c_ident = r.i16()
                    params = [parse_parameter(r, obj_by_handle, ext_by_type) for _ in range(n_params)]
                    if r.p != c_start + c_size:
                        rem = r.read(c_start + c_size - r.p) if r.p < c_start + c_size else None
                        if rem is None or len(rem) > 3 or any(rem):
                            raise ParseError(
                                f"Condition size mismatch: consumed {r.p - c_start} vs {c_size} (ot={ot}, num={num})"
                            )
                    conds.append({
                        "object_type": ot,
                        "object_type_name": (
                            ext_by_type[ot]["name"]
                            if ot in ext_by_type
                            else OBJECT_TYPES.get(ot, f"Type({ot})")
                        ),
                        "num": num,
                        "name": lookup_ace_name("condition", ot, num, ext_by_type),
                        "object_info": oi,
                        "object_name": resolve_object_label(ot, oi, obj_by_handle, ext_by_type),
                        "object_info_list": oil,
                        "is_qualifier": bool(ot >= 0 and (oi & 0x8000)),
                        "flags_raw": cflags_raw,
                        "flags": decode_flags(cflags_raw, ACE_FLAGS),
                        "other_flags_raw": coflags_raw,
                        "other_flags": decode_flags(coflags_raw, ACE_OTHER_FLAGS),
                        "def_type": def_type,
                        "identifier": c_ident,
                        "parameters": params,
                    })

                acts = []
                for _ in range(n_act):
                    a_start = r.p
                    a_size = r.u16()
                    ot = r.i16()
                    num = r.i16()
                    oi = r.u16()
                    oil = r.i16()
                    aflags_raw = r.u8()
                    aoflags_raw = r.u8()
                    n_params = r.u8()
                    def_type = r.u8()
                    params = [parse_parameter(r, obj_by_handle, ext_by_type) for _ in range(n_params)]
                    if r.p != a_start + a_size:
                        rem = r.read(a_start + a_size - r.p) if r.p < a_start + a_size else None
                        if rem is None or len(rem) > 3 or any(rem):
                            raise ParseError(
                                f"Action size mismatch: consumed {r.p - a_start} vs {a_size} (ot={ot}, num={num})"
                            )
                    acts.append({
                        "object_type": ot,
                        "object_type_name": (
                            ext_by_type[ot]["name"]
                            if ot in ext_by_type
                            else OBJECT_TYPES.get(ot, f"Type({ot})")
                        ),
                        "num": num,
                        "name": lookup_ace_name("action", ot, num, ext_by_type),
                        "object_info": oi,
                        "object_name": resolve_object_label(ot, oi, obj_by_handle, ext_by_type),
                        "object_info_list": oil,
                        "is_qualifier": bool(ot >= 0 and (oi & 0x8000)),
                        "flags_raw": aflags_raw,
                        "flags": decode_flags(aflags_raw, ACE_FLAGS),
                        "other_flags_raw": aoflags_raw,
                        "other_flags": decode_flags(aoflags_raw, ACE_OTHER_FLAGS),
                        "def_type": def_type,
                        "parameters": params,
                    })

                if r.p != g_start + g_size:
                    raise ParseError(f"EventGroup size mismatch: consumed {r.p - g_start} vs {g_size}")

                event_groups.append({
                    "flags_raw": g_flags_raw,
                    "flags": decode_flags(g_flags_raw, EVENT_GROUP_FLAGS),
                    "is_restricted": is_restricted,
                    "restrict_cpt": restrict_cpt,
                    "identifier": identifier,
                    "undo": undo,
                    "conditions": conds,
                    "actions": acts,
                })
            if r.p != end_pos:
                raise ParseError(f"ERev section overrun: {r.p} != {end_pos}")
        elif tag == b"ERop":
            _op_size = r.i32()
        elif tag == b"<<ER":
            break
        else:
            raise ParseError(f"Unknown Events block tag {tag!r} at {r.p - 4}")

    r.assert_end("FrameEvents")
    return {
        "max_objects": max_objects,
        "max_object_info": max_object_info,
        "number_of_players": number_of_players,
        "number_of_conditions": number_of_conditions,
        "qualifiers": qualifiers,
        "event_groups": event_groups,
    }


def format_param(p, frame_names_by_handle=None, group_names_by_id=None):
    code = p["code"]
    cname = p["code_name"]
    if "text" in p:
        op = p.get("comparison_op")
        if op:
            return f"{op} {p['text']}"
        return p["text"]
    if cname == "OBJECT":
        return p["object_name"]
    if cname in ("SAMPLE", "MUSIC", "CNDSAMPLE", "CNDMUSIC"):
        flags = []
        if p["flags"].get("Uninterruptible"):
            flags.append("uninterruptible")
        fl = f" ({', '.join(flags)})" if flags else ""
        return f"\"{p['name']}\" (handle={p['handle']}){fl}"
    if cname in ("KEY", "VMKEY"):
        return f"Key({p['key_name']})"
    if cname == "POSITION":
        pos = p["position"]
        rel = f" relative to {pos['parent_name']}" if pos["parent_name"] else ""
        layer = f" layer={pos['layer']}" if pos["layer"] not in (-1, 0) else ""
        return f"({pos['x']}, {pos['y']}){rel}{layer}"
    if cname in ("CREATE", "SYSCREATE"):
        pos = p["position"]
        rel = f" relative to {pos['parent_name']}" if pos["parent_name"] else ""
        return f"{p['object_name']} at ({pos['x']}, {pos['y']}){rel} (layer={pos['layer']})"
    if cname == "SHOOT":
        pos = p["position"]
        rel = f" relative to {pos['parent_name']}" if pos["parent_name"] else ""
        return f"{p['object_name']} speed={p['shoot_speed']} at ({pos['x']}, {pos['y']}){rel}"
    if cname == "TIME":
        return f"{p['timer_ms']}ms"
    if cname == "EVERY":
        return f"{p['delay_ms']}ms"
    if cname == "CMPTIME":
        return f"{p['comparison_op']} {p['timer_ms']}ms"
    if cname == "ZONE":
        return f"Zone({p['x1']},{p['y1']})-({p['x2']},{p['y2']})"
    if cname == "COLOUR":
        return p["color_hex"]
    if cname == "CLICK":
        return f"{'Double-' if p['double'] else ''}{p['button_name']}Click"
    if cname == "GROUPPOINTER":
        gid = p["id"]
        gname = group_names_by_id.get(gid) if group_names_by_id else None
        return f"Group \"{gname}\" (id={gid})" if gname else f"Group(id={gid})"
    if cname == "FRAME":
        fh = p["value"]
        if frame_names_by_handle and fh in frame_names_by_handle:
            return f"Frame \"{frame_names_by_handle[fh]}\" (handle={fh})"
        return f"Frame({fh})"
    if cname in ("STRING", "FILENAME", "FASTLOOPNAME"):
        return json.dumps(p["value"], ensure_ascii=False)
    if cname == "JOYDIRECTION":
        bits = p["value"]
        dirs = [n for b, n in ((1, "Up"), (2, "Down"), (4, "Left"), (8, "Right"), (16, "Fire1"), (32, "Fire2"), (64, "Fire3"), (128, "Fire4")) if bits & b]
        return "|".join(dirs) if dirs else f"0x{bits:x}"
    if cname == "NEWDIRECTION":
        mask = p["value"] & 0xFFFFFFFF
        if mask == 0xFFFFFFFF:
            return "Dir[ALL]"
        dirs = [str(d) for d in range(32) if mask & (1 << d)]
        return f"Dir[{','.join(dirs)}]" if len(dirs) <= 8 else f"DirMask(0x{mask:08x})"
    if cname == "INKEFFECT":
        eff = INK_EFFECTS.get(p["value1"], str(p["value1"]))
        return f"{eff} (param={p['value2']})"
    if cname == "FLAG":
        return f"Flag {p['value1']} ({p['value2']})"
    if "animation_name" in p:
        return f"{p['value']} ({json.dumps(p['animation_name'])})"
    if "label" in p:
        return p["label"]
    if "value" in p:
        return str(p["value"])
    if "value1" in p:
        return f"({p['value1']}, {p['value2']})"
    return json.dumps(p, ensure_ascii=False)


def render_events_text(frame_name, events, frame_names_by_handle):
    lines = [f"// Event sheet for frame: {frame_name}", ""]
    # Collect group names by id for GroupPointer lookups
    group_names = {}
    for eg in events["event_groups"]:
        for c in eg["conditions"]:
            if c["object_type"] == -1 and c["num"] == -10 and c["parameters"]:
                gp = c["parameters"][0]
                group_names[gp["id"]] = gp["name"]

    indent = 0
    ev_num = 0
    for eg in events["event_groups"]:
        conds = eg["conditions"]
        acts = eg["actions"]

        # Structural pseudo-events: NewGroup (-1, -10), GroupEnd (-1, -11), Remark (-1, -9)
        if len(conds) == 1 and conds[0]["object_type"] == -1 and conds[0]["num"] == -10:
            gp = conds[0]["parameters"][0]
            inactive = " [INACTIVE]" if gp["flags"].get("Inactive") else ""
            pad = "  " * indent
            lines.append(f"{pad}=== GROUP #{gp['id']}: {gp['name']}{inactive} ===")
            indent += 1
            continue
        if len(conds) == 1 and conds[0]["object_type"] == -1 and conds[0]["num"] == -11:
            indent = max(0, indent - 1)
            pad = "  " * indent
            lines.append(f"{pad}=== END GROUP ===")
            lines.append("")
            continue
        if len(conds) == 1 and conds[0]["object_type"] == -1 and conds[0]["num"] == -9:
            pad = "  " * indent
            txt = conds[0]["parameters"][1]["value"] if len(conds[0]["parameters"]) > 1 else ""
            lines.append(f"{pad}// {txt}")
            continue

        ev_num += 1
        pad = "  " * indent
        gflags = []
        if eg["flags"].get("Once"):
            gflags.append("Once")
        if eg["flags"].get("Inactive"):
            gflags.append("INACTIVE")
        if eg["flags"].get("NotAlways"):
            gflags.append("NotAlways")
        if eg["flags"].get("OrInGroup"):
            gflags.append("OR")
        if eg["flags"].get("OrLogical"):
            gflags.append("OR(logical)")
        hdr_extra = f" [{', '.join(gflags)}]" if gflags else ""
        lines.append(f"{pad}Event #{ev_num}{hdr_extra}")

        for c in conds:
            ot, num = c["object_type"], c["num"]
            if ot == -1 and num == -24:
                lines.append(f"{pad}  OR (filtered)")
                continue
            if ot == -1 and num == -25:
                lines.append(f"{pad}  OR (logical)")
                continue
            neg = "NOT " if c["other_flags"].get("Not") else ""
            p_strs = [
                format_param(p, frame_names_by_handle, group_names)
                for p in c["parameters"]
                if p.get("code_name") != "BUFFER4"
            ]
            p_part = f"({', '.join(p_strs)})" if p_strs else ""
            cname_disp = (
                "NotAlways [only one action when event loops]"
                if ot == -1 and num == -7
                else c["name"]
            )
            lines.append(f"{pad}  + {neg}{c['object_name']}: {cname_disp}{p_part}")

        for a in acts:
            p_strs = [
                format_param(p, frame_names_by_handle, group_names)
                for p in a["parameters"]
                if p.get("code_name") != "BUFFER4"
            ]
            p_part = f"({', '.join(p_strs)})" if p_strs else ""
            lines.append(f"{pad}      {a['object_name']}: {a['name']}{p_part}")
        lines.append("")

    return "\n".join(lines).rstrip() + "\n"


# --------------------------------------------------------------------------- Frame parser

def parse_frame(frame_idx, frame_handle, data, unicode_mode, obj_by_handle, ext_by_type):
    r = Reader(data, unicode_mode=unicode_mode)
    subchunks = read_chunk_list(r)
    r.assert_end(f"Frame {frame_idx}")

    name = f"Frame {frame_idx + 1}"
    password = None
    header = None
    virtual_rect = None
    palette = None
    palette_header = None
    layers = []
    instances = []
    instances_tail = None
    events = None
    movement_timer_base = None
    fade_in = None
    fade_out = None
    random_seed = None
    demo_file_path = None

    sub_inventory = []
    for ch in subchunks:
        cid = ch["id"]
        cdata = ch["data"]
        if cid == 13108:  # FRAMEHEADER
            fr = Reader(cdata)
            w = fr.i32()
            h = fr.i32()
            bg = fr.color()
            fl = fr.u32()
            fr.assert_end("FrameHeader")
            header = {
                "width": w,
                "height": h,
                "background_color": bg,
                "background_color_hex": rgb_hex(bg),
                "flags_raw": fl,
                "flags": decode_flags(fl, FRAME_HEADER_FLAGS),
            }
            ch["decoded"] = True
        elif cid == 13122:  # FRAMEVIRTUALRECT
            vr = Reader(cdata)
            left, top, right, bottom = vr.i32(), vr.i32(), vr.i32(), vr.i32()
            vr.assert_end("FrameVirtualRect")
            virtual_rect = {"left": left, "top": top, "right": right, "bottom": bottom}
            ch["decoded"] = True
        elif cid == 13109:  # FRAMENAME
            name = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 13110:  # FRAMEPASSWORD
            password = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 13111:  # FRAMEPALETTE
            pr = Reader(cdata)
            palette_header = pr.u32()
            palette = [pr.color() for _ in range(256)]
            pr.assert_end("FramePalette")
            ch["decoded"] = True
        elif cid == 13121:  # FRAMELAYERS
            lr = Reader(cdata, unicode_mode=unicode_mode)
            lcount = lr.u32()
            for lidx in range(lcount):
                lfl = lr.u32()
                xcoeff = lr.f32()
                ycoeff = lr.f32()
                nbg = lr.i32()
                bg_idx = lr.i32()
                lname = lr.cstr()
                layers.append({
                    "index": lidx,
                    "name": lname,
                    "flags_raw": lfl,
                    "flags": decode_flags(lfl, LAYER_FLAGS),
                    "x_coefficient": xcoeff,
                    "y_coefficient": ycoeff,
                    "number_of_backgrounds": nbg,
                    "background_index": bg_idx,
                })
            lr.assert_end("FrameLayers")
            ch["decoded"] = True
        elif cid == 13112:  # FRAMEITEMINSTANCES
            ir = Reader(cdata)
            icount = ir.u32()
            for _ in range(icount):
                inst_handle = ir.u16()
                oi = ir.u16()
                x = ir.i32()
                y = ir.i32()
                ptype = ir.i16()
                phandle = ir.i16()
                layer = ir.i16()
                unk = ir.i16()
                instances.append({
                    "handle": inst_handle,
                    "object_info": oi,
                    "object_name": obj_by_handle[oi]["name"] if oi in obj_by_handle else f"Obj#{oi}",
                    "x": x,
                    "y": y,
                    "parent_type": ptype,
                    "parent_type_name": PARENT_TYPES.get(ptype, f"Unknown({ptype})"),
                    "parent_handle": phandle,
                    "layer": layer,
                    "unknown": unk,
                })
            if ir.remaining() == 4:
                instances_tail = ir.u32()
            ir.assert_end("FrameItemInstances")
            ch["decoded"] = True
        elif cid == 13117:  # FRAMEEVENTS
            events = parse_events(cdata, unicode_mode, obj_by_handle, ext_by_type)
            ch["decoded"] = True
        elif cid == 13127:  # MVTTIMERBASE
            mr = Reader(cdata)
            movement_timer_base = mr.i32()
            mr.assert_end("MvtTimerBase")
            ch["decoded"] = True
        elif cid == 13115:  # FRAMEFADEIN
            tr = Reader(cdata)
            fade_in = parse_transition(tr, 0)
            ch["decoded"] = True
        elif cid == 13116:  # FRAMEFADEOUT
            tr = Reader(cdata)
            fade_out = parse_transition(tr, 0)
            ch["decoded"] = True
        elif cid == 13124:  # RANDOMSEED
            sr = Reader(cdata)
            random_seed = sr.i16()
            sr.assert_end("RandomSeed")
            ch["decoded"] = True
        elif cid == 13123:  # DEMOFILEPATH
            demo_file_path = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == CHUNK_LAST:
            ch["decoded"] = True

        sub_inventory.append({
            "id": ch["id"],
            "hex_id": ch["hex_id"],
            "name": ch["name"],
            "flags": ch["flags"],
            "raw_size": ch["raw_size"],
            "size": ch["size"],
            "decoded": ch["decoded"],
            "sha256": ch["sha256"],
        })

    frame_meta = {
        "index": frame_idx,
        "handle": frame_handle,
        "name": name,
        "password": password,
        "header": header,
        "virtual_rect": virtual_rect,
        "movement_timer_base": movement_timer_base,
        "random_seed": random_seed,
        "demo_file_path": demo_file_path,
        "fade_in": fade_in,
        "fade_out": fade_out,
        "layers": layers,
        "instances": instances,
        "instances_checksum": instances_tail,
        "palette_header": palette_header,
        "palette": palette,
        "chunks": sub_inventory,
    }
    return frame_meta, events


# --------------------------------------------------------------------------- Main dump driver

def dump_mmf2(exe_path, out_dir):
    with open(exe_path, "rb") as f:
        exe_bytes = f.read()

    overlay_offset = find_pe_overlay(exe_bytes)
    r = Reader(exe_bytes, pos=overlay_offset)

    pack_info = None
    if exe_bytes[r.p:r.p + 8] == PACK_MAGIC:
        pack_info = parse_pack_data(r)

    pame_offset = r.p
    magic = r.read(4)
    if magic == GAME_MAGIC_ANSI:
        unicode_mode = False
    elif magic == GAME_MAGIC_UNICODE:
        unicode_mode = True
    else:
        raise ParseError(f"Expected PAME/PAMU at {pame_offset}, got {magic!r}")

    runtime_version = r.u16()
    runtime_subversion = r.u16()
    product_version = r.u32()
    product_build = r.u32()

    if runtime_version != 0x0302:
        raise ParseError(f"Expected MMF2 runtime version 0x0302, got 0x{runtime_version:04x}")

    chunks = read_chunk_list(r)
    trailing_bytes = len(exe_bytes) - r.p
    if trailing_bytes != 0:
        raise ParseError(f"Unexpected {trailing_bytes} trailing bytes after LAST chunk")

    # Decode top-level chunks in dependency order
    app = {
        "name": None,
        "author": None,
        "copyright": None,
        "about_text": None,
        "doc": None,
        "editor_filename": None,
        "target_filename": None,
        "exe_only": None,
        "header": None,
        "extended_header": None,
        "menu": None,
        "global_values": [],
        "global_strings": [],
        "extensions": None,
        "ext_data": None,
        "sec_num": None,
        "protection": None,
        "frame_handles": [],
        "binary_files": [],
    }
    icon_rgba = None
    icon_meta = None
    ext_by_type = {}
    objects = []
    obj_by_handle = {}
    image_offsets = None
    font_offsets = None
    sound_offsets = None
    music_offsets = None
    frame_chunks = []
    image_bank_chunk = None
    font_bank_chunk = None
    sound_bank_chunk = None
    music_bank_chunk = None

    # Pass 1: metadata, offsets, extensions
    for ch in chunks:
        cid = ch["id"]
        cdata = ch["data"]
        if cid == 8739:
            app["header"] = parse_app_header(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8773:
            app["extended_header"] = parse_extended_header(cdata)
            ch["decoded"] = True
        elif cid == 8740:
            app["name"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8741:
            app["author"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8763:
            app["copyright"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8762:
            app["about_text"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8752:
            app["doc"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8750:
            app["editor_filename"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8751:
            app["target_filename"] = parse_string_chunk(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8768:
            er = Reader(cdata)
            app["exe_only"] = er.u8()
            er.assert_end("ExeOnly")
            ch["decoded"] = True
        elif cid == 8742:
            app["menu"] = parse_app_menu(cdata)
            ch["decoded"] = True
        elif cid == 8757:
            icon_rgba, icon_meta = parse_app_icon(cdata)
            ch["decoded"] = True
        elif cid == 8754:
            app["global_values"] = parse_global_values(cdata)
            ch["decoded"] = True
        elif cid == 8755:
            app["global_strings"] = parse_global_strings(cdata, unicode_mode)
            ch["decoded"] = True
        elif cid == 8756:
            app["extensions"] = parse_extensions(cdata, unicode_mode)
            for ext in app["extensions"]["items"]:
                ext_by_type[ext["object_type"]] = ext
            ch["decoded"] = True
        elif cid == 8748:
            er = Reader(cdata)
            ext_id = er.i32()
            rest = er.read()
            app["ext_data"] = {"id": ext_id, "size": len(rest), "sha256": sha256_hex(rest)}
            ch["decoded"] = True
        elif cid == 8759:
            app["sec_num"] = parse_secnum(cdata)
            ch["decoded"] = True
        elif cid == 8770:
            pr = Reader(cdata)
            app["protection"] = {"checksum": pr.u32()}
            pr.assert_end("Protection")
            ch["decoded"] = True
        elif cid == 8747:
            hr = Reader(cdata)
            if len(cdata) % 2 != 0:
                raise ParseError(f"FrameHandles length {len(cdata)} not even")
            app["frame_handles"] = [hr.i16() for _ in range(len(cdata) // 2)]
            hr.assert_end("FrameHandles")
            ch["decoded"] = True
        elif cid == 8760:
            br = Reader(cdata, unicode_mode=unicode_mode)
            bcount = br.u32()
            for _ in range(bcount):
                bnlen = br.u16()
                bname = br.read(bnlen).decode("cp1252", errors="replace")
                bdlen = br.u32()
                bbytes = br.read(bdlen)
                app["binary_files"].append({
                    "name": bname,
                    "size": bdlen,
                    "sha256": sha256_hex(bbytes),
                })
            br.assert_end("BinaryFiles")
            ch["decoded"] = True
        elif cid == 21845:
            image_offsets = parse_offsets(cdata)
            ch["decoded"] = True
        elif cid == 21846:
            font_offsets = parse_offsets(cdata)
            ch["decoded"] = True
        elif cid == 21847:
            sound_offsets = parse_offsets(cdata)
            ch["decoded"] = True
        elif cid == 21848:
            music_offsets = parse_offsets(cdata)
            ch["decoded"] = True
        elif cid == CHUNK_FRAME:
            frame_chunks.append(ch)
        elif cid == 26214:
            image_bank_chunk = ch
        elif cid == 26215:
            font_bank_chunk = ch
        elif cid == 26216:
            sound_bank_chunk = ch
        elif cid == 26217:
            music_bank_chunk = ch
        elif cid == CHUNK_LAST:
            ch["decoded"] = True

    # Pass 2: FrameItems (needs ext_by_type)
    for ch in chunks:
        if ch["id"] in (8745, 8767):
            objects = parse_frame_items(ch["data"], unicode_mode, ext_by_type)
            obj_by_handle = {o["handle"]: o for o in objects}
            ch["decoded"] = True

    # Pass 3: Frames (needs obj_by_handle & ext_by_type)
    # FRAMEHANDLES maps frame_handle -> frame_index; invert to get frame_index -> frame_handle.
    index_to_handle = {
        frame_idx: handle
        for handle, frame_idx in enumerate(app["frame_handles"])
        if frame_idx >= 0
    }
    frames = []
    default_palette = None
    for idx, ch in enumerate(frame_chunks):
        fh = index_to_handle.get(idx, idx)
        fmeta, fevents = parse_frame(idx, fh, ch["data"], unicode_mode, obj_by_handle, ext_by_type)
        ch["decoded"] = True
        if default_palette is None and fmeta["palette"] is not None:
            default_palette = fmeta["palette"]
        frames.append((fmeta, fevents))

    frame_names_by_handle = {fm["handle"]: fm["name"] for fm, _ in frames}

    # Pass 4: Asset banks
    images = []
    if image_bank_chunk is not None:
        images = parse_image_bank(image_bank_chunk["data"], image_offsets, default_palette)
        image_bank_chunk["decoded"] = True

    fonts = []
    if font_bank_chunk is not None:
        fonts = parse_font_bank(font_bank_chunk["data"], font_offsets, unicode_mode)
        font_bank_chunk["decoded"] = True

    sounds = []
    if sound_bank_chunk is not None:
        sounds = parse_sound_bank(sound_bank_chunk["data"], sound_offsets, unicode_mode)
        sound_bank_chunk["decoded"] = True

    music = []
    if music_bank_chunk is not None:
        music = parse_sound_bank(music_bank_chunk["data"], music_offsets, unicode_mode)
        music_bank_chunk["decoded"] = True

    # ----------------------------------------------------------------------- write dump
    os.makedirs(out_dir, exist_ok=True)
    for gen_file in ("game.json", "icon.png"):
        p = os.path.join(out_dir, gen_file)
        if os.path.exists(p):
            os.remove(p)
    for sub in ("objects", "frames", "images", "sounds", "music", "fonts"):
        p = os.path.join(out_dir, sub)
        if os.path.exists(p):
            shutil.rmtree(p)
    for sub in ("objects", "frames", "images", "sounds", "fonts"):
        os.makedirs(os.path.join(out_dir, sub), exist_ok=True)
    if music:
        os.makedirs(os.path.join(out_dir, "music"), exist_ok=True)

    # Icon
    if icon_rgba is not None:
        write_png(os.path.join(out_dir, "icon.png"), 16, 16, icon_rgba)

    # Objects
    obj_index = []
    for o in sorted(objects, key=lambda x: x["handle"]):
        stem = f"{o['handle']:03d}_{safe_stem(o['name'], 'unnamed')}"
        rel = f"objects/{stem}.json"
        write_json(os.path.join(out_dir, rel), o)
        obj_index.append({
            "handle": o["handle"],
            "name": o["name"],
            "object_type": o["object_type"],
            "object_type_name": o["object_type_name"],
            "file": rel,
        })
    write_json(os.path.join(out_dir, "objects", "index.json"), obj_index)

    # Frames & Event sheets
    frame_index = []
    total_event_groups = 0
    for fm, fev in frames:
        fidx = fm["index"]
        stem = f"{fidx:02d}_{safe_stem(fm['name'], f'frame_{fidx}')}"
        meta_rel = f"frames/{stem}.json"
        ev_json_rel = f"frames/{stem}_events.json"
        ev_txt_rel = f"frames/{stem}_events.txt"
        write_json(os.path.join(out_dir, meta_rel), fm)
        if fev is not None:
            total_event_groups += len(fev["event_groups"])
            write_json(os.path.join(out_dir, ev_json_rel), fev)
            txt = render_events_text(fm["name"], fev, frame_names_by_handle)
            with open(os.path.join(out_dir, ev_txt_rel), "w", encoding="utf-8", newline="\n") as f:
                f.write(txt)
        frame_index.append({
            "index": fm["index"],
            "handle": fm["handle"],
            "name": fm["name"],
            "width": fm["header"]["width"],
            "height": fm["header"]["height"],
            "virtual_rect": fm["virtual_rect"],
            "layer_count": len(fm["layers"]),
            "instance_count": len(fm["instances"]),
            "event_group_count": len(fev["event_groups"]) if fev else 0,
            "file": meta_rel,
            "events_json": ev_json_rel if fev else None,
            "events_txt": ev_txt_rel if fev else None,
        })

    # Images
    img_index = []
    for im in sorted(images, key=lambda x: x["handle"]):
        rel = f"images/{im['handle']:04d}.png"
        write_png(os.path.join(out_dir, rel), im["width"], im["height"], im["rgba"])
        entry = {k: v for k, v in im.items() if k != "rgba"}
        entry["file"] = rel
        img_index.append(entry)
    write_json(os.path.join(out_dir, "images", "index.json"), img_index)

    # Sounds
    snd_index = []
    for sn in sorted(sounds, key=lambda x: x["handle"]):
        stem = f"{sn['handle']:03d}_{safe_stem(sn['name'], 'sound')}"
        rel = f"sounds/{stem}{sn['ext']}"
        with open(os.path.join(out_dir, rel), "wb") as f:
            f.write(sn["bytes"])
        entry = {k: v for k, v in sn.items() if k != "bytes"}
        entry["file"] = rel
        snd_index.append(entry)
    write_json(os.path.join(out_dir, "sounds", "index.json"), snd_index)

    # Music
    mus_index = []
    for ms in sorted(music, key=lambda x: x["handle"]):
        stem = f"{ms['handle']:03d}_{safe_stem(ms['name'], 'music')}"
        rel = f"music/{stem}{ms['ext']}"
        with open(os.path.join(out_dir, rel), "wb") as f:
            f.write(ms["bytes"])
        entry = {k: v for k, v in ms.items() if k != "bytes"}
        entry["file"] = rel
        mus_index.append(entry)
    if mus_index:
        write_json(os.path.join(out_dir, "music", "index.json"), mus_index)

    # Fonts
    write_json(os.path.join(out_dir, "fonts", "index.json"), sorted(fonts, key=lambda x: x["handle"]))

    # Chunk inventory (top-level)
    chunk_inventory = [
        {
            "id": ch["id"],
            "hex_id": ch["hex_id"],
            "name": ch["name"],
            "flags": ch["flags"],
            "raw_size": ch["raw_size"],
            "size": ch["size"],
            "decoded": ch["decoded"],
            "sha256": ch["sha256"],
        }
        for ch in chunks
    ]

    counts = {
        "frames": len(frames),
        "objects": len(objects),
        "images": len(images),
        "sounds": len(sounds),
        "fonts": len(fonts),
        "event_groups": total_event_groups,
    }
    if music:
        counts["music"] = len(music)

    game_json = {
        "engine": "mmf2",
        "source_exe": os.path.basename(exe_path),
        "exe_size": len(exe_bytes),
        "exe_sha256": sha256_hex(exe_bytes),
        "overlay_offset": overlay_offset,
        "pame_offset": pame_offset,
        "trailing_bytes": trailing_bytes,
        "pack": pack_info,
        "game_header": {
            "magic": magic.decode("ascii"),
            "unicode": unicode_mode,
            "runtime_version": f"0x{runtime_version:04x}",
            "runtime_subversion": runtime_subversion,
            "product_version": product_version,
            "product_build": product_build,
        },
        "application": app,
        "icon": {"file": "icon.png", **icon_meta} if icon_meta else None,
        "frames": frame_index,
        "counts": counts,
        "chunks": chunk_inventory,
    }
    write_json(os.path.join(out_dir, "game.json"), game_json)

    undecoded = [c for c in chunk_inventory if not c["decoded"]]
    print(
        f"Dumped {os.path.basename(exe_path)}: "
        + ", ".join(f"{v} {k}" for k, v in counts.items())
        + f" (undecoded top-level chunks: {len(undecoded)})"
    )


def main():
    if len(sys.argv) != 3:
        sys.stderr.write("Usage: python3 -I scripts/mmf2dump.py GAME.exe OUTDIR\n")
        sys.exit(2)
    dump_mmf2(sys.argv[1], sys.argv[2])


if __name__ == "__main__":
    main()
