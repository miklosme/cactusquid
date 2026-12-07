// object bullet4 (index 16)
// sprite: sprite32
// mask: -1
// parent: bullet
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
x=round(x/8)*8
speed=16
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<-32 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
