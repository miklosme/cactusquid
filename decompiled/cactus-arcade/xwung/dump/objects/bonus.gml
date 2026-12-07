// object bonus (index 21)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
time=220
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if time>0 time-=1 else {instance_destroy() instance_create(x,y,blip)}
// --- end code ---
