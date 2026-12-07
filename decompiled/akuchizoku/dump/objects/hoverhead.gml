// object hoverhead (index 33)
// sprite: hover_normal
// mask: -1
// parent: boss
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
image_speed=0.15
image_xscale=8
image_yscale=8
energie=600
reload=159
start=0
on=0
my_x=360
ready=0
name='"VOMIT UNIT"#11:40 PM'
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=hover_die
{
gravity=0.1
if y+48*8>476 {y=476-48*8 hspeed=-3 vspeed=0 gravity=0}
if y=476-48*8 {player_create.shake=4 my_id=instance_create(x+24+random(45*8),448,smoke) my_id.hspeed=-4 my_id.vspeed=-random(2)}
if x<-432 instance_destroy()
exit
}

if energie>0
{
y+=lengthdir_x(0.75,my_dir)
my_dir+=2
}
else
{
repeat (16)
{
my_id=instance_create(x+12*8,y+34*8,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (8) {my_id=instance_create(x+12*8-32+random(64),y+34*8-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
player_create.shake=24
sound_play(explode2)
sprite_index=hover_die
image_index=1
image_speed=0.25
exit
}
if x>256 and start=0 {x-=2 energie=850 if x=256 {ready=1 start=1} exit}
ready=1
if reload>0 reload-=1 else
{
if on=0 on=1 else on=0
my_x=120
gravity_dir=270
image_speed=0.1
start_speed=2
start_dir=180
reload=600
sprite_index=hover_puke
image_index=0
}


if sprite_index=hover_puke
{
if image_index<3 x+=2
if image_index>12 x-=2
if image_index>3 and image_index<11
{
if frac(reload*0.2)=0 sound_play(puke)
if frac(reload*0.5)=0
{
my_id=instance_create(x+128,y+288,big_blood)
my_id.direction=start_dir
my_id.speed=start_speed
my_id.gravity=0.1
my_id.gravity_direction=gravity_dir
if image_index<7
{
start_speed+=0.35
start_dir-=0.4
gravity_dir-=8
}
else
{
start_speed-=0.25
start_dir+=0.3
gravity_dir+=8
}
}
}
}

if on=1
{
if reload=360 or reload=330 or reload=300
{
sprite_index=hover_shoot
image_index=1
sound_play(shortshot)
start_dir=155
repeat 6
{
my_id=instance_create(x+64,y+40,small_blood)
my_id.direction=start_dir
my_id.speed=4
my_id.gravity=0.025
my_id.friction=0.0125
start_dir+=10
}
}
}

if on=0
{
if reload=360 or reload=330 or reload=300
{
sound_play(expell)
my_id=instance_create(x+372,y+264,strutsbomb)
my_id.hspeed=2
}
}

if on=0
{
if reload=240 or reload=200 or reload=160
{
dir=-floor(random(45))
sound_play(expell)
repeat (5)
{
my_id=instance_create(x+372,y+264,blood_bomb)
my_id.gravity_direction=170
my_id.gravity=0.05
my_id.direction=dir
my_id.speed=3
dir+=8
}
}
}

if on=1
{
if reload=240 or reload=200 or reload=160
{
sound_play(expell)
my_id=instance_create(x+344,y+288,struts)
my_id.gravity_direction=270
my_id.gravity=0.1
my_id.my_x=my_x
my_x+=120
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=hover_puke {image_speed=0.15 sprite_index=hover_normal}
if sprite_index=hover_shoot {image_speed=0.15 sprite_index=hover_normal}
if sprite_index=hover_die {image_speed=0 image_index=0}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=0 or energie<=0 alpha=0
sprite=sprite_index
draw_sprite_snap()
if alpha>0 
{
alpha-=0.2
image_alpha=alpha
if sprite_index=hover_normal sprite_index=hnspr
if sprite_index=hover_shoot sprite_index=hsspr
if sprite_index=hover_puke sprite_index=hpspr
draw_sprite_snap()
sprite_index=sprite
image_alpha=1
}
// --- end code ---
