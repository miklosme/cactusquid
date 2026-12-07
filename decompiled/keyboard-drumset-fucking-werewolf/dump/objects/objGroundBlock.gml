// object objGroundBlock (index 5)
// sprite: sprBlockWhite
// mask: -1
// parent: objBlock
// solid=1 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
angle=-15+random(30)
my_x=0
my_y=0
image_index=x*(1/32)
image_speed=0.15
blocky=y
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_height+96 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,blocky)
// --- end code ---
