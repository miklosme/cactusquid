// object objBalloon (index 18)
// sprite: sprBalloon
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=global.miscolor
image_xscale=2+random(2)
image_yscale=3+random(2)
hspeed=(-1+round(random(1))*2)*2
energie=20
reload=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if floor(random(2))=1 
{
instance_create(x+16,y+8,objAmmo)
instance_create(x-16,y+8,objAmmo)
instance_create(x,y-16,objAmmo)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<room_width/2-global.width*0.5-720 x=room_width/2+global.width*0.5+720
if x>room_width/2+global.width*0.5+720 x=room_width/2-global.width*0.5-720
image_angle=lengthdir_x(10,x*1.5)
y+=lengthdir_y(1,x*2)
if y>30 y=30
if reload>0 reload-=1
if instance_number(objEnemy)<15
{
if round(random(60))=2 and x>room_width/2-global.width*0.5 and x<room_width/2+global.width*0.5 and reload=0
{
reload=60
sound_play(launch)
my_id=instance_create(x+lengthdir_x(image_yscale*26,image_angle+270),y+lengthdir_y(image_yscale*26,image_angle+270),objEgg)
my_id.vspeed=2
}
}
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
instance_destroy()
// --- end code ---
