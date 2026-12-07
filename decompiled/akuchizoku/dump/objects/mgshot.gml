// object mgshot (index 177)
// sprite: sprite216
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if image_blend=c_white image_blend=make_color_hsv(random(255),255,255) else image_blend=c_white
image_index=direction*0.1
draw_sprite_snap()
// --- end code ---
