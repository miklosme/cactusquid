// object strutsbomb (index 43)
// sprite: bigbomb_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
gravity=0.1
image_speed=0.15+random(0.5)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>424 {vspeed=-2-random(1) hspeed=-6}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
