// object lowblow (index 103)
// sprite: lowblow_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.5
my_dir=0
energie=50
my_y=y
reload=240
shootdir=0
reload2=0
shot=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
player_create.shake=16
repeat (24)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
instance_create(x,y,pickuprocket)

repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=12+random(8)
}
sound_play(explode2)
my_id=instance_create(x,y,lowblow_leftbit)
my_id.image_index=12
my_id.hspeed=-8
my_id=instance_create(x,y,lowblow_rightbit)
my_id.hspeed=8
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
exit
}
if shot=1 {if hspeed>-2 hspeed-=0.02 if x<-150 instance_destroy() exit}
if x>420 hspeed=-2 else {if hspeed<0 hspeed+=0.02 else hspeed=0}
y=my_y+lengthdir_x(12,my_dir)
my_dir+=2
if hspeed=0
{
if reload>0 reload-=1 else shot=1
if reload<50
{
i=0
if reload2>0 reload2-=1 else
{
reload2=6
sound_play(puke)
repeat (4)
{
my_id=instance_create(x-18*4,y+5*4,blood_bubble2)
my_id.direction=270+lengthdir_x(30,shootdir+45*i)
my_id.speed=3+lengthdir_x(1,reload*1.8)
my_id.gravity_direction=90
my_id.gravity=0.08
my_id=instance_create(x+17*4,y+5*4,blood_bubble2)
my_id.direction=270-lengthdir_x(30,shootdir+45*i)
my_id.speed=3+lengthdir_x(1,reload*1.8)
my_id.gravity_direction=90
my_id.gravity=0.08
i+=1
}
}
//shootdir+=2
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
energie=0
// --- end code ---
