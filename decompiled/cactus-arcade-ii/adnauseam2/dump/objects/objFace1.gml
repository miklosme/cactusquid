// object objFace1 (index 44)
// sprite: sprFace1
// mask: -1
// parent: objBoss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=4
y=960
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
left=1
dir_add=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer)
{
hspeed=0
if y>-150 vspeed-=0.2 else instance_destroy()
exit
}
if y>240 {vspeed=-4 exit} else {if vspeed<0 {vspeed+=0.1 exit} else vspeed=0}


if left=1 {if x>100 hspeed-=0.2 else {if phase<3 phase+=1 else over=1 left=0}} else {if x<540 hspeed+=0.2 else {if phase<3 {left=1 dir=270 dir_add=0}}}

if phase=1
{
if speed>4 speed=4
if left=0
{
my_id=instance_create(x,y,objCoin) 
my_id.vspeed=-3-random(1)
my_id.direction+=-4+random(8)
my_id.friction=0.1
}
}

if phase=2
{
if y<160 {vspeed+=0.1} else {if vspeed>0 {vspeed-=0.1} else vspeed=0}
if speed>4 speed=4
if left=0 and x>100
{
dir_add+=1
dir+=dir_add
my_id=instance_create(x,y,objCoin) 
my_id.vspeed=-3-random(1)
my_id.friction=0.1
my_id.direction=dir
}
}

if phase=3
{
if y<160 {vspeed+=0.1} else {if vspeed>0 {vspeed-=0.1} else vspeed=0}
if speed>4 speed=4
if left=0 
{
dir_add+=1
dir+=dir_add
my_id=instance_create(x,y,objCoin) 
my_id.vspeed=-3-random(1)
my_id.direction=dir
if reload>0 {reload-=1 exit}
reload=30
repeat(6)
{
my_id=instance_create(x,y,objMoney)
if instance_exists(objPlayer) my_id.direction=point_direction(x,y,objPlayer.x,objPlayer.y)-20+random(40) else my_id.direction=250+random(40)
my_id.speed=5+random(2)
}
}
if speed>4 speed=4
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_xscale=0.95+random(0.05) image_yscale=image_xscale image_angle=-1+random(2)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if phase>=3 instance_destroy()
// --- end code ---
