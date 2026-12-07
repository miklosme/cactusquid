// object armed_tentacle (index 101)
// sprite: sprite83
// mask: -1
// parent: new_enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
my_laser=55.12
energie=100
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(x+lengthdir_x(24,image_angle),y+lengthdir_y(24,image_angle),explosion)
instance_create(x,y,screen_shake)
sound_play(expl2_snd)
repeat (32)
{
my_id=instance_create(x-20+random(40),y-20+random(40),chunks)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

image_blend=squid.image_blend
if reload>0 reload-=1
if squid.mode>0 and squid.wait=0
{
if squid.mode<99
{
if reload=0
{
if global.my_player=player2 reload=4 else reload=7
my_id=instance_create(x+lengthdir_x(50,image_angle),y+lengthdir_y(50,image_angle),big_new_bullet)
my_id.speed=3
my_id.direction=image_angle
}
}
else
{
if !instance_exists(my_laser) {my_laser=instance_create(x,y,beam) my_laser.target=id my_laser.imsquid=1}
my_laser.x=x+lengthdir_x(45,image_angle)
my_laser.y=y+lengthdir_y(45,image_angle)
my_laser.image_angle=image_angle
}
}
// --- end code ---

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
if squid.stage=0
{
if squid.shield-other.energie>0 squid.shield-=other.energie else squid.shield=0
}
else
{
if energie-other.energie>0 energie-=other.energie else instance_destroy()
}
with other {if image_index<4 {my_id=instance_create(x,y,blow) my_id.image_blend=c_yellow} else instance_create(x,y,smallest_explosion) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if other.dangerous=0 or squid.wait>0 exit
if squid.stage=0
{
if squid.shield>0 squid.shield-=2
}
else
{
if energie>0 energie-=2 else instance_destroy()
}
with other instance_destroy()
// --- end code ---
