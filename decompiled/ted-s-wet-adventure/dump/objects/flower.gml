// object flower (index 14)
// sprite: sprite11
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.5+random(1)
image_yscale=0.5+random(1)
image_angle=random(360)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(10))=1 image_angle+=1-random(2)
// --- end code ---
