// object objMenu (index 14)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text(320,160,"LEFT MOUSE - Place Block#RIGHT MOUSE - Delete Block#SPACE - Start Level#R - Restart Level##A - Walk Left#D - Walk Right#W - Jump###game by cactus#music by nagz")
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
room_goto_next()
// --- end code ---
