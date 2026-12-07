// object bullet3 (index 15)
// sprite: sprite16
// mask: -1
// parent: bullet
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
x=round(x/8)*8
vspeed=-32
image_speed=0.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<-32 instance_destroy()
// --- end code ---
