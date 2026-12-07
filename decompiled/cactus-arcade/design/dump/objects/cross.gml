// object cross (index 7)
// sprite: sprite4
// mask: -1
// parent: -100
// solid=0 visible=1 depth=8 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_alpha=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_alpha>0 image_alpha-=0.01 else instance_destroy()
// --- end code ---
