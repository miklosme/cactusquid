// object objGrenade (index 16)
// sprite: sprGrenade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=200
image_xscale=2
image_yscale=3
gravity=0.2
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sound_play(explode3)
sound_play(explode2)
instance_destroy()
repeat(7) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(4) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=3 my_id.vspeed=-abs(my_id.vspeed)}
repeat(3) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}


global.my_x=x
global.my_y=y
with objEnemy
{
if point_distance(x,y,global.my_x,global.my_y)<120
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
}

with objMisc
{
if point_distance(x,y,global.my_x,global.my_y)<120
{
repeat(15) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(8) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(10) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}

global.my_x=x
global.my_y=y
with objEnemy
{
dist=point_distance(x,y,global.my_x,global.my_y)
if dist<=64
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
if dist>64 and dist<160
{
repeat (2) set_sprite()
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
energie=0
}
}
instance_destroy()
}
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(1)) instance_create(x-5+random(10),y-5+random(10),objSmoke)
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=14) =====
// --- code action ---
if alarm[0]>1 alarm[0]=1
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=4) =====
// --- code action ---
move_bounce_solid(0)
speed*=0.75
// --- end code ---
