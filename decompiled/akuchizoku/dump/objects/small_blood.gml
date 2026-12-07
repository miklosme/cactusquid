// object small_blood (index 14)
// sprite: blooddrop2_spr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=random(4)
image_speed=0.1
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>460-random(30) {instance_destroy() instance_create(x,y,blood_splat)}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
