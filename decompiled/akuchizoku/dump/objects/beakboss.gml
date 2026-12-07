// object beakboss (index 55)
// sprite: beakboss_spr
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=8
spreload=0
reload=0
phase=1
hurt_spr=wbeakboss
energie=500
ready=0
name='"SPINE UNIT"#10:51 PM'
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if hspeed>-4 
{
if round(random(2))=0 {my_id=instance_create(x+10*8,y+48*8,smoke) my_id.hspeed=-4-random(2) my_id.direction-=random(30)}
}
if energie<=0
{
if sprite_index=beakboss_spr
{
player_create.shake=24
sound_play(hitsplode)
sound_play(explode2)
repeat (8) {my_id=instance_create(x+29*8-32+random(64),y+11*8-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (24)
{
my_id=instance_create(x+29*8,y+11*8,blood_spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
repeat (16)
{
my_id=instance_create(x+29*8,y+11*8,spark)
my_id.direction=random(360)
my_id.speed=8+random(12)
}
repeat (6)
{
my_id=instance_create(x+29*8,y+11*8,pickuprocket)
my_id.speed=2+random(2)
my_id.direction=random(360)
}
repeat (16)
{
my_id=instance_create(x+29*8,y+11*8,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
dir=0
repeat (12)
{
my_id=instance_create(x+29*8,y+11*8,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.hspeed-=4
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
sprite_index=beakboss_dead
instance_create(x+29*8,y+11*8,bbupperjaw)
instance_create(x+29*8,y+11*8,bblowerjaw)
}
if hspeed>-4 hspeed-=0.1
if x<-420 instance_destroy()
friction=0
exit
}

if x>260 {hspeed=-2.5 energie=500 exit} else friction=0.15
ready=1
if reload>0 reload-=1 else {image_speed=0.15 reload=600}

if reload=340
{
sound_play(expell)
my_id=instance_create(x+39*8,y+22*8,firesmoke1)
my_id.image_blend=c_red
dir=115
repeat (5)
{
my_id=instance_create(x+38*8,y+21*8,blood_shot)
my_id.direction=dir
my_id.gravity=0.05
my_id.speed=6
dir+=10
}
}

if reload=280
{
sound_play(expell)
my_id=instance_create(x+36*8,y+25*8,firesmoke1)
my_id.image_blend=c_red
dir=115
repeat (5)
{
my_id=instance_create(x+35*8,y+24*8,blood_shot)
my_id.direction=dir
my_id.gravity=0.05
my_id.speed=6
dir+=10
}
}

if reload=220
{
sound_play(expell)
my_id=instance_create(x+33*8,y+28*8,firesmoke1)
my_id.image_blend=c_red
dir=115
repeat (5)
{
my_id=instance_create(x+32*8,y+27*8,blood_shot)
my_id.direction=dir
my_id.gravity=0.05
my_id.speed=6
dir+=10
}
}

if reload=100
{
sound_play(launch)
sound_play(expell2)
my_id=instance_create(x+4*8,y+34*8,firesmoke1)
my_id.image_blend=c_red
dir=115
if phase=0 
{
repeat (3)
{
my_id=instance_create(x+1*8,y+31*8,blood_missile)
my_id.direction=dir
my_id.gravity=0.05
my_id.speed=3
if instance_exists(player_obj) my_id.target=player_obj else my_id.target=-1000
dir+=15
}
phase=1
}
else
{
repeat (16)
{
my_id=instance_create(x+1*8,y+31*8,blood_bubble2)
my_id.direction=115-20+random(40)
my_id.speed=random(4)
my_id.sway=1+random(3)
}
phase=0
}
}
if image_index>14 and image_index<26
{
if spreload>0 spreload-=1
else
{
sound_play(puke)
my_id=instance_create(x+26*8,y+80,big_blood_exp)
my_id.direction=190-spdir2
my_id.speed=4
my_id.my_dir=spdir1*2
my_id.depth=1
spreload=8
spdir1+=6
spdir2+=3
}
}
else {spdir1=0 spdir2=10}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>260 or energie<=0 alpha=0
sprite=sprite_index
draw_sprite_snap()
if alpha>0 
{
alpha-=0.2
image_alpha=alpha
sprite_index=hurt_spr
draw_sprite_snap()
sprite_index=sprite
image_alpha=1
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
energie=-1
// --- end code ---
