// object bullet2 (index 6)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=-y*(1/16)
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=20) =====
// --- code action ---
collector.shake=10
objSurfacer.distance=50
global.hitx=x
global.hity=y
global.myx=x
global.myy=y
global.mydir=direction-180
sound_play(explsnd)
instance_create(x,y,explosion)
repeat (14) instance_create(x,y,spark)
with block 
{
if object_index=block1
{
if point_distance(x+8,y+8,global.myx,global.myy)<48
{
instance_destroy() 
instance_create(x+8,y+8,explosion)
repeat (14) instance_create(x+8,y+8,spark)
//repeat (4) {my_id=instance_create(x+8,y+8,fragment) my_id.direction=point_direction(global.myx,global.myy,x+8,y+8)}
}
else {if point_distance(x+8,y+8,global.myx,global.myy)<64 sprite_index=tile2} 
}
}
with block check()
with limbs
{
if point_distance(x,y,global.myx,global.myy)<120
{
motion_add(point_direction(global.myx,global.myy,x,y),12-point_distance(x,y,global.myx,global.myy)*0.1)
}
}
with civilian {if point_distance(x,y,global.myx,global.myy)<80 energie=0}
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
