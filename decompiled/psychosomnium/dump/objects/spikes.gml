// object spikes (index 2)
// sprite: sprSpikes
// mask: -1
// parent: dangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=2
image_xscale=2
image_speed=0
if place_free(x+4,y) image_xscale=-2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
