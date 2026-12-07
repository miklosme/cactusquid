// object ornament (index 28)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
spr1=ornament_spr
image_speed=0.2
sprite_index=spr1
type=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !type=global.type exit
draw_sprite_camera()
// --- end code ---
