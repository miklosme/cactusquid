// object objBurningBlock (index 2)
// sprite: sprBurningFloor
// mask: sprFloor
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
instance_create(x,y-16,objFire)
ispeed=0.25-random(0.05)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index<11 image_index+=ispeed else instance_destroy()
if image_index>9 
{
if gravity=0 {
global.my_id=id
with objBlock {
test=0
if place_meeting(x-2,y,global.my_id) test=1
if place_meeting(x+2,y,global.my_id) test=1
if place_meeting(x,y-2,global.my_id) test=1
if place_meeting(x,y+2,global.my_id) test=1
if test=1 {
instance_create(x,y,objBurningBlock)
instance_destroy()
}
}
}
gravity=0.1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snapped()
// --- end code ---
