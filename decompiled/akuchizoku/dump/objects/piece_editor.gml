// object piece_editor (index 24)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=1
my_select=piece_green
my_sprite=greenspr
shade=0
reload=10
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
my_id=instance_create(floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,my_select)
my_id.image_xscale=size
my_id.image_yscale=size
my_id.image_index=shade
my_id.my_sprite=my_sprite
my_id.shade=shade
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
draw_set_color(c_red)
draw_sprite_ext(my_sprite,shade,floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,size,size,0,c_white,1)
// --- end code ---

// ===== EVENT: keypress 6 (type=9, subtype=54) =====
// --- code action ---
shade=2
// --- end code ---

// ===== EVENT: keypress 5 (type=9, subtype=53) =====
// --- code action ---
shade=1
// --- end code ---

// ===== EVENT: keypress 4 (type=9, subtype=52) =====
// --- code action ---
shade=0
// --- end code ---

// ===== EVENT: keypress 3 (type=9, subtype=51) =====
// --- code action ---
my_select=piece_brown
my_sprite=brownspr
// --- end code ---

// ===== EVENT: keypress 2 (type=9, subtype=50) =====
// --- code action ---
my_select=piece_blue
my_sprite=bluespr
// --- end code ---

// ===== EVENT: keypress 1 (type=9, subtype=49) =====
// --- code action ---
my_select=piece_green
my_sprite=greenspr
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
size-=1
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
size+=1
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
instance_create(floor(mouse_x*(1/8))*8,floor(mouse_y*(1/8))*8,editcore)
// --- end code ---

// ===== EVENT: keypress shift (type=9, subtype=16) =====
// --- code action ---
if reload>0 exit
instance_destroy()
instance_create(x,y,skeleton_editor)
// --- end code ---

// ===== EVENT: keypress backspace (type=9, subtype=8) =====
// --- code action ---
with piece {image_xscale=image_xscale/8 image_yscale=image_yscale/8}
// --- end code ---
