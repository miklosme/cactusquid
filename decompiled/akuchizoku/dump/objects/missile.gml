// object missile (index 7)
// sprite: missile_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
hspeed+=0.1
if room=room4 instance_create(x,y,crazysmoke) else instance_create(x,y,smoke)
if image_index<3 image_index+=0.25
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
instance_destroy()
dir=random(360)
if player_create.shake<6 player_create.shake=6
repeat (4) {my_id=instance_create(x-16+random(32),y-16+random(32),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.05 my_id.gravity_direction=90 my_id.speed=random(2)}
repeat (5)
{
if room=room4 my_id=instance_create(x,y,crazysmoke) else my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
sound_play(hitsplode)
if other.energie>10 other.energie-=10 else other.energie=0
with other
{
if variable_local_exists("alpha")
{
if alpha<=0 alpha=1
}
}
repeat (8)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=6+random(4)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
