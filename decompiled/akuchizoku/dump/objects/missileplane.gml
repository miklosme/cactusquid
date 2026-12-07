// object missileplane (index 49)
// sprite: enemyplane2_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
image_xscale=4
image_yscale=4
image_speed=0.5
energie=8
reload=30
hspeed=-2
my_dir=random(360)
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
repeat (4)
{
my_id=instance_create(x,y,pickuprocket)
my_id.speed=2+random(2)
my_id.direction=random(360)
}
repeat (3)
{
my_id=instance_create(x,y,pickuprocket)
my_id.speed=2+random(2)
my_id.direction=random(360)
}
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
player_create.shake=12
instance_destroy()
sound_play(explode2)
instance_create(x-32,y,front_plane)
instance_create(x+32,y,back_plane)
instance_create(x,y-8,falling_man)
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
exit
}
if x<-100 instance_destroy()
y+=lengthdir_x(0.5,my_dir)
my_dir+=2
if x>600 or x<40 exit
if reload>0 reload-=1 else
{
sound_play(explode)
reload=100
my_id=instance_create(x+48,y,blood_missile)
my_id.gravity=0.1
my_id.hspeed=1
if instance_exists(player_obj) my_id.target=player_obj else my_id.target=-1000
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
