// object grass (index 2)
// sprite: sprite3
// mask: -1
// parent: temp
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_xscale=0.5+random(2)
image_yscale=0.5+random(2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(10))=1 image_angle+=1-random(2)
// --- end code ---
