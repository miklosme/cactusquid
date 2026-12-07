// object blood (index 3)
// sprite: sprBlood2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
image_speed=0
image_blend=c64_red
gravity=0.15
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed<2 sprite_index=sprBlood1 else sprite_index=sprBlood2
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=1) =====
// --- code action ---
instance_destroy() my_id=instance_create(x,y,hit) my_id.image_blend=c64_red
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_index=direction*(1/45)
draw_sprite_snap()
// --- end code ---
