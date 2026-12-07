// object dot (index 8)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=8 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale>1 image_xscale-=0.05
if image_yscale>1 image_yscale-=0.05
if image_xscale<=1 and image_yscale<=1 instance_destroy()
// --- end code ---
