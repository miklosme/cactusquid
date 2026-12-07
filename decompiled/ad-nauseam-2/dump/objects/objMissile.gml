// object objMissile (index 36)
// sprite: sprMissile
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1+random(0.1)
image_yscale=1+random(0.1)
image_speed=0.1+random(0.15)
life=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
my_id=instance_nearest(x,y,objEnemy)
if my_id>0
{
motion_add(point_direction(x,y,my_id.x,my_id.y),0.75)
}
else
{
motion_add(direction,0.2)
}
if speed>12 speed=12
if round(random(3))=2 instance_create(x,y,objSmoke)
image_angle=direction
if life>0 life-=1 else {instance_destroy() instance_create(x,y,objExplosion)}
if objGameplay.level>40
{
image_blend=merge_color(c_white,c_teal,0.15)
}
else {if instance_exists(objPlayer) image_blend=objPlayer.image_blend}
// --- end code ---

// ===== EVENT: collision with objEnemyProjectile (type=4, subtype=13) =====
// --- code action ---
if other.energie>24 other.energie-=24 else
{
objGameplay.distance=20
global.hitx=other.x
global.hity=other.y
sound_play(sndExplosion1)
with other
{
instance_destroy()
instance_create(x,y,objExplosion)
}
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<100 motion_add(point_direction(global.hitx,global.hity,x,y),(100-dist)*0.02)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<100 motion_add(point_direction(global.hitx,global.hity,x,y),(100-dist)*0.02)
}
}
instance_destroy() 
instance_create(x,y,objExplosion)
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=8) =====
// --- code action ---
if other.energie>12 other.energie-=12 else
{
objGameplay.distance=50
sound_play(sndBigexplosion1)
sound_play(sndBigexplosion2)
global.hitx=x
global.hity=y
with other
{
instance_destroy()
repeat (12)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=my_id.speed*3
}
}
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<300 motion_add(point_direction(global.hitx,global.hity,x,y),(300-dist)*0.05)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<400 motion_add(point_direction(global.hitx,global.hity,x,y),(400-dist)*0.05)
}
with other
{
my_x=x
my_y=y
repeat (24) 
{
my_id=instance_create(my_x-48+random(96),my_y-48+random(96),objDebris)
my_id.direction=point_direction(my_x,my_y,my_id.x,my_id.y)
my_id.speed=6+random(6)
my_id.image_blend=image_blend
}
}
}
instance_destroy() 
instance_create(x,y,objExplosion)
// --- end code ---

// ===== EVENT: collision with objSegment (type=4, subtype=0) =====
// --- code action ---
if other.energie>24 other.energie-=24 else
{
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)

with other
{
instance_destroy()
repeat (3)
{
instance_create(x+lengthdir_x(32*image_xscale,image_angle)-24+random(48),y+lengthdir_y(32*image_xscale,image_angle)-24+random(48),objExplosion)
}
}
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<200 motion_add(point_direction(global.hitx,global.hity,x,y),(200-dist)*0.05)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<200 motion_add(point_direction(global.hitx,global.hity,x,y),(200-dist)*0.05)
}
with other
{
my_x=x+lengthdir_x(32*image_xscale,image_angle)
my_y=y+lengthdir_y(32*image_xscale,image_angle)
repeat (10) 
{
my_id=instance_create(my_x-24+random(48),my_y-24+random(48),objDebris)
my_id.direction=point_direction(my_x,my_y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
}
}
instance_destroy() 
instance_create(x,y,objExplosion)
// --- end code ---
