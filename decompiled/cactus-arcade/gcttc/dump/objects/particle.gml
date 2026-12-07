// object particle (index 1)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
dir_change=-1+round(random(1))*2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_alpha>0 image_alpha-=0.01 else instance_destroy()
image_angle+=dir_change*5
// --- end code ---
