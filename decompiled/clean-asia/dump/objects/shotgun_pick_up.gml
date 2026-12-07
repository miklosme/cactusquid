// object shotgun_pick_up (index 37)
// sprite: sprite24
// mask: -1
// parent: pick_up
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=0
on=0
vspeed=2
image_angle=270
my_ammo=100
image_speed=0 image_index=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: collision with player1 (type=4, subtype=7) =====
// --- code action ---
if on=0 and keyboard_check(ord('X'))=0
{
with pick_up {if on=1 {on=2 vspeed=2 alarm[0]=20}}
on=1
player1.ammo=my_ammo
player1.limit=100
player1.weapon="V-1800 BOLT GUN"
vspeed=0
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if on=1
{
if reload>0 reload-=1 else
{
if player.ammo>1 player.ammo-=1 else {on=2 vspeed=2 player.ammo=0 player.reload=60}
reload=5
my_id=instance_create(x+lengthdir_x(36,image_angle),y+lengthdir_y(36,image_angle),bullet)
my_id.direction=image_angle+7
my_id.image_angle=image_angle+7
my_id=instance_create(x+lengthdir_x(36,image_angle),y+lengthdir_y(36,image_angle),bullet)
my_id.direction=image_angle-7
my_id.image_angle=image_angle-7
my_id=instance_create(x+lengthdir_x(36,image_angle),y+lengthdir_y(36,image_angle),bullet)
my_id.direction=image_angle
my_id.image_angle=image_angle
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(player1)
{
if on=1 
{
my_ammo=player1.ammo
player1.gun=2
x=player1.x
y=player1.y
if image_angle>360 image_angle-=360
if image_angle<86 or image_angle>180 image_angle+=4 else {if image_angle>94 image_angle-=4 else image_angle=90}
}
else image_angle+=1
}
else
{
if on<2 on=0
vspeed=2
image_angle+=1
}
draw_my_sprite()
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if on=1 {on=2 vspeed=2 player.ammo=0 alarm[0]=20}
// --- end code ---
