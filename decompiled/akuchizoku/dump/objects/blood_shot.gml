// object blood_shot (index 2)
// sprite: blooddrop_spr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_index=(round(direction/45))
if y>460-random(30) {instance_destroy() instance_create(x,y,blood_splat)}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x>800 or x<-200 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
