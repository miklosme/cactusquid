// object spinn (index 54)
// sprite: spinn_still
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.15
reload=0
my_x=240
start=0
energie=13
my_dir=0
image_index=random(4)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
y+=lengthdir_x(abs(hspeed)*0.25,my_dir)
my_dir+=2
if energie<=0
{
repeat (10)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
instance_create(x,y,pickuprocket)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,blood_spark)
my_id.direction=random(360)
my_id.speed=4+random(6)
}
sound_play(expell)
dir=0
player_create.shake=8
repeat (6)
{
my_id=instance_create(x-8,y,blood_splat)
my_id.direction=dir
my_id.speed=2
dir+=360/6
}
dir=0
repeat (12)
{
my_id=instance_create(x-8,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
instance_destroy()
exit
}
if start=1
{
if sprite_index=spinn_activate
{
if image_index>0 image_index-=0.25 else {sprite_index=spinn_still image_speed=0.15}
}
}
if start=0
{
if x>my_x hspeed=-2 else {if hspeed<0 hspeed+=0.05 else hspeed=0}
}
if speed>0 exit
if sprite_index=spinn_still {sprite_index=spinn_activate image_speed=0 image_index=0}
if sprite_index=spinn_activate
{
if image_index<3 image_index+=0.25 else {image_index=0 sprite_index=spinn_spinn}
}
if sprite_index=spinn_spinn
{
if image_index<15 image_index+=0.25 else {start=1 image_index=3 sprite_index=spinn_activate gravity_direction=0 gravity=0.2 exit}
if reload>0 {reload-=1 exit}
dir=0
reload=6
sound_play(longshot)
repeat (4)
{
my_id=instance_create(x-8+lengthdir_x(32,-image_index*(90/16)+dir),y-12+lengthdir_y(32,-image_index*(90/16)+dir),small_blood)
my_id.direction=-image_index*(90/16)+dir
my_id.speed=4
dir+=90
}
}
// --- end code ---

// ===== EVENT: collision with missile (type=4, subtype=7) =====
// --- code action ---
energie=-1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if start=1 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
