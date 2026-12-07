// object skeleton_editor (index 130)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
index=0
reload=10
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
my_id=instance_create(floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,skeleton)
my_id.image_index=index
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
draw_sprite_ext(skeletonspr,index,floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,4,4,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if index>0 index-=1 else index=23
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if index<23 index+=1 else index=0
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
instance_create(floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,editcore)
// --- end code ---

// ===== EVENT: keypress shift (type=9, subtype=16) =====
// --- code action ---
if reload>0 exit
instance_destroy()
instance_create(x,y,piece_editor)
// --- end code ---
