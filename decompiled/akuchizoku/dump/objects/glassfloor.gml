// object glassfloor (index 73)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=95 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.completed=-1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(water,0,0,240,20,4,0,merge_color(c_white,background_color,0.2),0.4)
// --- end code ---
