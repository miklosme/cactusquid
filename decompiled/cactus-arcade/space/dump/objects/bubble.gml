// object bubble (index 30)
// sprite: sprite28
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=2
image_xscale=8
image_yscale=8
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
