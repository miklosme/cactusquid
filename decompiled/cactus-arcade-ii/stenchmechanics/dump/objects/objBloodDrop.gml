// object objBloodDrop (index 49)
// sprite: sprBloodDrop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
gravity=0.75
// --- end code ---

// ===== EVENT: collision with objDoor (type=4, subtype=16) =====
// --- code action ---
instance_create(x,y,objBloodSmoke)
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=3) =====
// --- code action ---
instance_create(x,y,objBloodSmoke)
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
