// object rocketeer (index 34)
// sprite: nrocketeer
// mask: rocketeer_msk
// parent: player_obj
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
reload=0
image_speed=0.2
my_dir=0
length=0
shot=0
my_id=instance_create(x,y,satellite)
my_id.value=1
my_id=instance_create(x,y,satellite)
my_id.value=0.5
my_id=instance_create(x,y,satellite)
my_id.value=0
my_id=instance_create(x,y,satellite)
my_id.value=-1
my_id=instance_create(x,y,satellite)
my_id.value=-0.5
angle=0
sreload=15
attack=0
retract=0
greload=0
bombs=1
bombattack=0
bombreload=0
invincible=160
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
global.completed=1
instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if invincible>0 invincible-=1
if reload>0 reload-=1
my_dir+=2.2
y+=lengthdir_x(0.5,my_dir)
if shot>0 {shot-=1 length+=16} else {if length>96 length-=8}
if sreload>0 sreload-=1
if retract=1
{
if length>0 length-=3 else {retract=0 if attack=2 sprite_index=grocketeer else sprite_index=nrocketeer}
}
else
{
if length<96 length+=3
}

if greload>0 greload-=1

if attack=2 and retract=0
{
global.dir=0
with satellite
{
x=rocketeer.x+lengthdir_x(rocketeer.length*0.7,(rocketeer.my_dir+global.dir)*2)
y=rocketeer.y+lengthdir_y(rocketeer.length*0.7,(rocketeer.my_dir+global.dir)*2)
global.dir+=360/instance_number(satellite)
}
}

if attack=0 and retract=1
{
global.dir=0
with satellite
{
x=rocketeer.x+lengthdir_x(rocketeer.length*0.7,(rocketeer.my_dir+global.dir)*2)
y=rocketeer.y+lengthdir_y(rocketeer.length*0.7,(rocketeer.my_dir+global.dir)*2)
global.dir+=360/instance_number(satellite)
}
}

if bombattack>0
{
if frac(bombattack*0.25)=0 sound_play(ringshoot)
my_dir+=(100-bombattack)*0.05
if bombreload>0 bombreload-=1 else
{
player_create.shake=6.5
player_create.shake=6.5
bombattack-=1
bombreload=floor(bombattack*0.01)
with satellite
{
my_id=instance_create(x+lengthdir_x(12,point_direction(rocketeer.x,rocketeer.y,x,y)),y+lengthdir_y(12,point_direction(rocketeer.x,rocketeer.y,x,y)),skeletonsuper)
my_id.direction=point_direction(rocketeer.x,rocketeer.y,x,y)
my_id.speed=16
my_id.image_xscale=4
my_id.image_index=my_id.direction/10
my_id.damage=2
}
}
}



if y>416 and room=room0
{
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with satellite
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
// --- end code ---

// ===== EVENT: collision with skeleton (type=4, subtype=129) =====
// --- code action ---
if invincible>0 exit
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
instance_destroy()
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
with satellite instance_destroy()
// --- end code ---

// ===== EVENT: collision with enemy_shot (type=4, subtype=9) =====
// --- code action ---
if invincible>0 exit
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
instance_destroy()
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
with satellite instance_destroy()
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if invincible>0 exit
if other.energie<=0 exit
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
sound_play(playerdie)
instance_destroy()
with satellite
{
instance_destroy()
dir=random(360)
repeat (5)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=1
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/5
}
}
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if attack=2 exit
if angle<180 angle+=2
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if attack=2
{
if retract=0 and bombattack=0
{
if bombs>0
{
bombs-=1
bombattack=100 
}
}
exit
}
if angle>0 angle-=2
// --- end code ---

// ===== EVENT: keyboard V (type=5, subtype=86) =====
// --- code action ---
if attack=2 {if retract=1 or greload>0 exit greload=5 my_id=instance_create(x+32,y-2,bullet) my_id.direction=-5+random(10) my_id.speed=12 if room=room4 my_id.image_blend=c_red else my_id.image_blend=c_yellow sound_play(shortshot) exit}
if attack>0 exit
if sreload>0 exit
sreload=15
if shot=0 and length=96 {sound_play(satelliteshoot) shot=8 with satellite hit=0}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if speed>0 exit
if y<460 y+=4
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if speed>0 exit
if x<624 x+=4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if speed>0 exit
if y>16 y-=4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if speed>0 exit
if x>16 x-=4
// --- end code ---

// ===== EVENT: other user0 (type=7, subtype=10) =====
// --- code action ---
sound_play(playerdie)
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
instance_destroy()
dir=0
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
with satellite instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if frac(invincible*0.5)=0 draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if retract>0 or bombattack>0 exit
if attack<2 attack+=1 else attack=0
if attack=2 or attack=0 retract=1
// --- end code ---
