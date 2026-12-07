// object squid (index 32)
// sprite: squid_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15
image_xscale=4
image_yscale=4
reload=0
start_dir=170
energie=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
repeat (8)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (16)
{
my_id=instance_create(x,y,blood_spark)
my_id.direction=random(360)
my_id.speed=4+random(6)
}
sound_play(expell)
dir=0
instance_create(x,y,pickuprocket)
repeat (6)
{
my_id=instance_create(x-8,y,blood_splat)
my_id.direction=dir
my_id.speed=2
dir+=360/6
}
player_create.shake=12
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
if image_index>10 
{
hspeed+=0.1 
if reload=0 
{
reload=4
if x>15 and x<600
{
sound_play(softsound)
my_id=instance_create(x,y-4,small_blood) 
my_id.direction=0 
my_id.speed=start_speed
my_id.gravity_direction=270
my_id.gravity=0.1
}
}
else reload-=1
}
if x>740 instance_destroy()
if image_index>2 and image_index<10 {if hspeed>-0.5 hspeed-=0.15 else hspeed=-0.5 start_dir=190 start_speed=5}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
