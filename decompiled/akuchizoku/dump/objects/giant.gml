// object giant (index 1)
// sprite: giant_boss
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
image_speed=0.2
reload=0
energie=100
hurt_spr=ghspr
alpha=0
ready=0
name='"GIANT UNIT"#10:14 PM'
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=dead_giant 
{
dir=-15
if round(random(1))=0
{
repeat (3)
{
reload=60
my_id=instance_create(x+80,y+104,smoke)
my_id.gravity_direction=90
my_id.gravity=0.05
my_id.direction=dir
my_id.speed=1+random(1)
dir+=10
}
}
if x<-100 instance_destroy()
exit
}
else
{
if x>500 {x-=1 energie=100 exit}
ready=1
if energie<=0
{
repeat (16)
{
my_id=instance_create(x,y+36,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (8) {my_id=instance_create(x-32+random(64),y+36-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (24)
{
my_id=instance_create(x,y+36,blood_spark)
my_id.direction=random(360)
my_id.speed=8+random(8)
}
player_create.shake=20
sound_play(explode2)
sprite_index=dead_giant
image_speed=0.25
image_index=1
hspeed=-4
dir=0
repeat (12)
{
my_id=instance_create(x,y+36,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.hspeed-=4
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
}
if reload>0 reload-=1 else
{
dir=-floor(random(45))
sound_play(expell)
repeat (4)
{
reload=60
my_id=instance_create(x+88,y+104,blood_shot)
my_id.gravity_direction=170
my_id.gravity=0.05
my_id.direction=dir
my_id.speed=3
dir+=10
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=dead_giant
{
image_index=10
image_speed=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>500 or energie<=0 alpha=0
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
