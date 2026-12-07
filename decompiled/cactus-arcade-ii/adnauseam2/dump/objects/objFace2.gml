// object objFace2 (index 43)
// sprite: sprFace2
// mask: -1
// parent: objBoss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=4
y=-400
image_speed=0.15
energie=500
phase=0
dir=270
reload=0
dir_add=0
i=0
repeat(5)
{
my_pill[i]=-112
i+=1
}
next=0
on=0
over=0
v=0
dead=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with objPlayer
{
my_id=instance_create(x,y,objThing)
my_id.sprite_index=sprite_index
my_id.image_index=image_index
my_id.image_speed=image_speed
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale*2
my_id.vspeed=-16
instance_destroy()
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer)
{
over=1
if y>-400 vspeed-=0.2 else instance_destroy()
exit
}
if over=1 and !instance_exists(objEnemyProjectile)
{
if y<900 vspeed+=0.1 else instance_destroy()
if vspeed>2 vspeed=2
if round(random(4))=1 
{
if dead=0 {dead=1 bgm_FadeVol(objGameplay.song,0,5000)}
sound_play(sndBigexplosion1)
sound_play(sndBigexplosion2)
my_id=instance_create(x-120+random(240),y-32+random(320),objExplosion) 
global.hitx=my_id.x
global.hity=my_id.y
if global.hity>460 global.hity=460
objGameplay.distance=20
}
if round(random(3))=1 instance_create(x-120+random(240),y-32+random(320),objSmoke) 
exit
}

if y>80
{
if vspeed>0 {vspeed-=0.1 exit} else vspeed=0
}
else exit
if phase=2
{
if instance_exists(objPill) exit
dir1=random(180)
dir2=random(180)
dir3=random(180)
if !instance_exists(objSyrringe)
{
if next<5 next+=1 else {next=0 over=1}
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270+dir1
my_id.image_angle=my_id.direction
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270+dir2
my_id.image_angle=my_id.direction
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270-dir1
my_id.image_angle=my_id.direction
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270-dir2
my_id.image_angle=my_id.direction
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270+dir3
my_id.image_angle=my_id.direction
my_id=instance_create(x,y,objSyrringe)
my_id.speed=4
my_id.direction=270-dir3
my_id.image_angle=my_id.direction
}
}
if instance_exists(objSyrringe) exit
if phase=1
{
if speed>0 exit
i=0
repeat (5)
{
if !instance_exists(my_pill[i])
{
if round(random(30))=2
{
if next<30 next+=1 else {next=0 phase=2}
my_pill[i]=instance_create(x,y,objPill)
my_pill[i].image_angle=random(360)
my_pill[i].direction=my_pill[i].image_angle
my_pill[i].speed=4+random(2)
my_pill[i].length=random(16)
}
}
i+=1
}
}
if instance_exists(objPill) exit
if phase=0
{
if next<360 next+=1 else {next=0 phase=1}
dir+=2
if reload>0 {reload-=1 exit}
reload=4
repeat (3)
{
my_id=instance_create(x,y,objViagra)
my_id.direction=270+dir
my_id.speed=6
my_id=instance_create(x,y,objViagra)
my_id.direction=270-dir
my_id.speed=6
dir+=120
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_xscale=0.95+random(0.05) image_yscale=image_xscale image_angle=-1+random(2)
// --- end code ---
