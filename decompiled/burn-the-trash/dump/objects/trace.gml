// object trace (index 2)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_alpha>0 image_alpha-=0.025 else instance_destroy()
image_xscale+=0.025
image_yscale+=0.025
// --- end code ---
