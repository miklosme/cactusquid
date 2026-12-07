// object objTable (index 1)
// sprite: sprTables
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
wait=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
if mouse_x>x and mouse_x<x+24 and mouse_y>y and mouse_y<y+16 image_blend=c_white else image_blend=global.color
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if wait>0 exit
if image_blend=c_white room=rmWorkingBeer
// --- end code ---
