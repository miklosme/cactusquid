// object objPlayer2 (index 34)
// sprite: sprPlayer2
// mask: -1
// parent: objPlayer
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.8
image_yscale=0.8
image_speed=0.2
reload=0
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)
repeat (8)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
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
repeat (10) 
{
my_id=instance_create(x-24+random(48),y-24+random(48),objDebris)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
stage=0
amount=1
energie=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<100 energie+=0.25
if reload>0 reload-=1
image_angle=-hspeed*2+2-random(4)
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if hspeed>0 hspeed-=1 else {if hspeed<-1 hspeed+=1 else hspeed=0}
}
if !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if vspeed>0 vspeed-=1 else {if vspeed<-1 vspeed+=1 else vspeed=0}
}
if objGameplay.level>20 and objGameplay.level<41
{
if stage=0 amount=0
stage=1
if amount<1 amount+=0.05 
image_blend=merge_color(c_white,c_black,amount)
}
if objGameplay.level<20 or objGameplay.level>40
{
if stage>0 amount=0
stage=0
if amount<1 amount+=0.05 
image_blend=merge_color(c_black,c_white,amount)
}
// --- end code ---

// ===== EVENT: collision with objEnemyProjectile (type=4, subtype=13) =====
// --- code action ---
if global.invincible>0 exit
instance_destroy()
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)
repeat (8)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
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
repeat (10) 
{
my_id=instance_create(x-24+random(48),y-24+random(48),objDebris)
my_id.direction=point_direction(y,x,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=8) =====
// --- code action ---
if global.invincible>0 exit
instance_destroy()
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)
repeat (8)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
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
repeat (10) 
{
my_id=instance_create(x-24+random(48),y-24+random(48),objDebris)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
// --- end code ---

// ===== EVENT: collision with objSegment (type=4, subtype=0) =====
// --- code action ---
if global.invincible>0 exit
instance_destroy()
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)
repeat (8)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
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
repeat (10) 
{
my_id=instance_create(x-24+random(48),y-24+random(48),objDebris)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 exit
if keyboard_check(ord('X'))
{
if energie>1.6 energie-=1.6
if energie>2
{
if speed>3 speed=3
reload=2
my_id=instance_create(x,y-38,objBigBullet)
my_id.vspeed=-16
my_id.direction+=-5+random(10)
my_id.image_angle=my_id.direction
my_id.image_yscale=0.5-random(0.1)
my_id.image_xscale=0.75-random(0.1)
my_id=instance_create(x,y+32,objBullet)
my_id.vspeed=-16
my_id.image_angle=270-10+random(20)
my_id.direction=my_id.image_angle
}
}
else
{
energie-=0.1
reload=3
my_id=instance_create(x-16,y-32,objBullet)
my_id.vspeed=-16
my_id.image_angle=90
my_id.direction=90-6+random(12)
my_id.image_angle=my_id.direction
my_id=instance_create(x+16,y-32,objBullet)
my_id.vspeed=-16
my_id.image_angle=90
my_id.direction=90-6+random(12)
my_id.image_angle=my_id.direction
}
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if reload=0 and energie>16
{
energie-=16
reload=30
objGameplay.distance=50
global.hitx=x
global.hity=y
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<600 motion_add(point_direction(global.hitx,global.hity,x,y),(600-dist)*0.3)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<600 motion_add(point_direction(global.hitx,global.hity,x,y),(600-dist)*0.1)
}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if vspeed<5 vspeed+=1
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if hspeed<5 hspeed+=1
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if vspeed>-5 vspeed-=1
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if hspeed>-5 hspeed-=1
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x<20 x=20
if x>620 x=620
if y<20 y=20
if y>460 y=460
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if objGameplay.level>40
{
draw_sprite_ext(sprite_index,image_index,x+1,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x-1,y,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y+1,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,x,y-1,image_xscale,image_yscale,image_angle,c_black,image_alpha)
}
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
