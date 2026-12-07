// object object8 (index 8)
// sprite: sprite21
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=20
image_yscale=15
image_alpha=0.1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_index=random(100)
visible=round(random(0.6))
image_blend=make_color_hsv(random(255),random(255),random(255))
// --- end code ---
