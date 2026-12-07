// object glim (index 5)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.2+random(1)
image_yscale=image_xscale
alpha=random(1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=random(alpha)
if alpha>0 alpha-=0.005 else instance_destroy()
// --- end code ---
