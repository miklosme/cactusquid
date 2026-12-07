// object objMisc (index 12)
// sprite: sprMisc
// mask: -1
// parent: objBlock
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=20
image_index=random(10)
image_yscale=3+random(2)
image_xscale=3+random(2)
image_blend=global.miscolor
move_contact_solid(270,1000)
image_speed=0
if place_meeting(x,y,objBlock) instance_destroy()
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if floor(random(2))=1 
{
instance_create(x,y,objAmmo)
instance_create(x+20,y,objAmmo)
instance_create(x-20,y,objAmmo)
}
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=10) =====
// --- code action ---
if other.on=0 exit
//with other move_contact_solid(direction,1000)
other.on=0
if energie>0 {energie-=1 exit}
sound_play(explode3)
sound_play(explode2)
repeat(15) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(8) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(10) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}

global.my_x=x
global.my_y=y
with objEnemy
{
dist=point_distance(x,y,global.my_x,global.my_y)
if dist<=84
{
repeat(6) instance_create(x-16+random(32),y-16+random(32),objExplosion)
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(8) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
}
if dist>84 and dist<160
{
repeat (2) set_sprite()
repeat(10) {my_id=instance_create(x-16+random(32),y-16+random(32),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
energie=0
}
}
instance_destroy()
// --- end code ---
