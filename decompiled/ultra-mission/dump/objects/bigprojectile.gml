// object bigprojectile (index 23)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=0.75
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_aqua,c_white,random(1))
direction+=-4+random(8)
instance_create(x,y,smoke)
// --- end code ---

// ===== EVENT: collision with block2 (type=4, subtype=19) =====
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
if point_distance(x+8,y+8,global.myx,global.myy)<48
{
instance_destroy() 
instance_create(x+8,y+8,explosion)
repeat (14) instance_create(x+8,y+8,spark)
//repeat (4) {my_id=instance_create(x+8,y+8,fragment) my_id.direction=point_direction(global.myx,global.myy,x+8,y+8)}
}
else {if point_distance(x+8,y+8,global.myx,global.myy)<64 if object_index=block1 sprite_index=tile2 else sprite_index=tile4} 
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

// ===== EVENT: collision with block1 (type=4, subtype=3) =====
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
if point_distance(x+8,y+8,global.myx,global.myy)<48
{
instance_destroy() 
instance_create(x+8,y+8,explosion)
repeat (14) instance_create(x+8,y+8,spark)
//repeat (4) {my_id=instance_create(x+8,y+8,fragment) my_id.direction=point_direction(global.myx,global.myy,x+8,y+8)}
}
else {if point_distance(x+8,y+8,global.myx,global.myy)<64 if object_index=block1 sprite_index=tile2 else sprite_index=tile4} 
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
