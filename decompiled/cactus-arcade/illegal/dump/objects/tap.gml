// object tap (index 59)
// sprite: sprite35
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color
start_x=x
x+=100
value=100
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1
{
x=mouse_x
if x<start_x x=start_x 
if x>start_x+200 x=start_x+200
}
image_alpha=0.5+random(0.5)
if global.colors=0 image_blend=global.color else image_blend=c_red
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
display_mouse_set(x,y+12)
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
on=1
// --- end code ---
