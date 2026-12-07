// object poppenkast (index 7)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c64_orange)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(318,106,"POPPENKAST",4,12,0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room_goto_next()
// --- end code ---
