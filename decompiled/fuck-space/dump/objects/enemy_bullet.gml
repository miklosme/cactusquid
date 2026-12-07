// object enemy_bullet (index 10)
// sprite: sprite10
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
x=round(x/8)*8
y=round(y/8)*8
vspeed=16
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_width+32 instance_destroy()
instance_create(x,y,particle)
// --- end code ---
