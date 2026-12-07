// object object12 (index 12)
// sprite: sprBlockBad
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.05)
image_index=random(100)
image_xscale=0
image_yscale=0
if room=Menu
{
image_blend=make_color_rgb(255,85,85)
}
start=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=1 exit
if image_xscale<1 image_xscale+=0.025 else start=1
image_yscale=image_xscale
// --- end code ---
