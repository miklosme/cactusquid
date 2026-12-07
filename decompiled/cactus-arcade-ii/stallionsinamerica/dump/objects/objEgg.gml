// object objEgg (index 20)
// sprite: sprEgg
// mask: sprite23
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=200
gravity=0.2
image_blend=global.miscolor
xscale=0
yscale=0
image_xscale=2
image_yscale=3
energie=20
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sound_play(explode3)
sound_play(explode2)
instance_destroy()
repeat(7) instance_create(x-image_xscale*16+random(image_xscale*32),y-image_yscale*16+random(image_yscale*32),objExplosion)
repeat(4) {my_id=instance_create(x-16+random(32),y-16+random(32),objBigExplosion) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=3 my_id.vspeed=-abs(my_id.vspeed)}
repeat(9) {my_id=instance_create(x-16+random(32),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
if round(random(1))=0 instance_create(x,y-20,objZombie) else 
{
repeat (2+random(4))
{
my_id=instance_create(x-2+random(4),y-2+random(4),objBat)
}
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if xscale<2 xscale+=0.1
if yscale<3 yscale+=0.1
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=10) =====
// --- code action ---
if other.on=0 exit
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
if floor(random(2))=1 
{
instance_create(x+16,y+8,objAmmo)
instance_create(x-16,y+8,objAmmo)
instance_create(x,y-16,objAmmo)
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=4) =====
// --- code action ---
if !place_free(x,y+vspeed) {move_contact_solid(direction,speed) speed=0} else {move_bounce_solid(0) speed*=0.5}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,xscale,yscale,image_angle,image_blend,image_alpha)
// --- end code ---
