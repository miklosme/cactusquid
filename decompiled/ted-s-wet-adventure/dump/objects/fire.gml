// object fire (index 7)
// sprite: sprite7
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=random(0.5)
image_xscale=0.5+random(0.5)
image_yscale=0.5+random(0.5)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(6))=1 image_angle+=-8+random(16)
// --- end code ---
