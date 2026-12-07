// object struts (index 42)
// sprite: goose_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_yscale=4
image_xscale=4
my_x=0
energie=6
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
sound_play(hitground)
instance_destroy()
player_create.shake=8
dir=0
repeat (12)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
dir=60
repeat 7
{
my_id=instance_create(x,y-24,small_blood)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=220
dir+=10
}
}


if y+vspeed>448
{
vspeed=0
gravity=0
image_speed=0.25+random(0.05)
y=448
depth=-2
}
if y=448
{
if x>my_x or !instance_exists(hoverhead) {x-=3 if x<-68 instance_destroy()}
}
else
{
x+=2
}
// --- end code ---

// ===== EVENT: collision with strutsbomb (type=4, subtype=43) =====
// --- code action ---
sound_play(hitsplode)
instance_destroy()
dir=0
player_create.shake=12
repeat (12)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
my_id.depth=-4
dir+=360/12
}
dir=60
repeat 7
{
my_id=instance_create(x,y-24,small_blood)
my_id.direction=dir
my_id.speed=8
my_id.gravity=0.1
my_id.gravity_direction=220
my_id.depth=-4
dir+=10
}
repeat (8)
{
my_id=instance_create(x,y,blood_spark)
my_id.direction=random(360)
my_id.speed=4+random(6)
}

with other
{
dir=0
repeat (8)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=2
my_id.gravity=0.1
my_id.gravity_direction=90
my_id.depth=-4
dir+=360/8
}
instance_destroy()
my_id.depth=-4
repeat (8) {my_id=instance_create(x-32+random(64),y-24+random(48),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}

}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
