// object bgpiece (index 70)
// sprite: sprite99
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=4
image_yscale=4
image_speed=0.1
image_alpha=0.7
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-100 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
// --- end code ---
