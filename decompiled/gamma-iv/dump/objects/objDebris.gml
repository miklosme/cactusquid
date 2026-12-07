// object objDebris (index 4)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_xscale=speed
image_yscale=image_xscale*0.125
if speed<=0 instance_destroy()
// --- end code ---
