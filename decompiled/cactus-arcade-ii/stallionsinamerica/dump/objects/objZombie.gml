// object objZombie (index 0)
// sprite: sprZombie
// mask: sprite23
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=2+random(2)
image_xscale=2+random(2)
image_speed=0.5
energie=2
move_contact_solid(270,1000)
image_blend=global.zombiecolor
scale=image_xscale
hspeed=(-1+round(random(1))*2)*scale/2.5
image_xscale=-sign(hspeed)*scale
alarm[0]=2
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if floor(random(2))=1 instance_create(x,y,objAmmo)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
while place_meeting(x,y,objBlock) y-=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x,y+1)
{
if abs(hspeed)=0 hspeed=(-1+round(random(1))*2)*scale/2.5
if !place_free(x+hspeed*4,y)
{
hspeed=-hspeed
image_xscale=-sign(hspeed)*scale
}
if place_free(x+hspeed*8,y+1) 
{
hspeed=-hspeed
image_xscale=-sign(hspeed)*scale
}
}
else {y+=1 image_index-=image_speed hspeed=0}
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=10) =====
// --- code action ---
if other.on=0 exit
other.on=0
if energie>0
{
set_sprite()
energie-=1
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
}
else
{
sound_play(explode3)
sound_play(explode2)
repeat(15) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(20) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(10) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
