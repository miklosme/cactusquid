// object beeboss (index 15)
// sprite: beeboss_spr
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_speed=0.2
reload=400
reload2=30
energie=125
hurt_spr=bbspr
ready=0
name='"HIVE UNIT"#10:37 PM'
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=deadbeeboss
{
if x<-150 instance_destroy()
if image_index<9 image_index+=0.25
if round(random(1)) {my_id=instance_create(x+96,y+72,smoke) my_id.vspeed=-2-random(3) my_id.hspeed=-4}
exit
}

if x>520 {x-=2 energie=125 exit}
if x>510 {x-=1 energie=125 exit}
ready=1
if energie<=0
{
repeat (16)
{
my_id=instance_create(x-13*8,y+14*8,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (8) {my_id=instance_create(x-13*8-32+random(64),y+14*8-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x-13*8,y+14*8,spark)
my_id.direction=random(360)
my_id.speed=8+random(8)
}
player_create.shake=24
dir=0
repeat 8
{
my_id=instance_create(x-13*8,y+14*8,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.075
my_id.gravity_direction=90
dir+=360/8
}
sound_play(explode2)
sprite_index=deadbeeboss
image_speed=0
image_index=0
hspeed=-4
exit
}
if reload>0 reload-=1 else reload=600
if reload<300
{
if reload2>0 reload2-=1 else
{
reload2=30
my_id=instance_create(x+12,y+64,bee)
my_id.vspeed=-3
my_id.gravity_direction=180
my_id.gravity=0.075
}
}
if reload=450  or reload=500 or reload=550
{
sound_play(expell2)
start_speed=2+random(2)
dir=70
repeat (5)
{
my_id=instance_create(x+96,y+72,blood_shot)
my_id.direction=dir
my_id.speed=start_speed
my_id.gravity_direction=220
my_id.gravity=0.1
dir+=10
my_id.depth=-2
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>510 or energie<=0 alpha=0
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
