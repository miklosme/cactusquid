// object fade_in (index 18)
// sprite: fade_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1001 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=1
image_speed=0.25
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_tiled_ext(sprite_index,image_index,x,y,4,4,c_white,1)
// --- end code ---
