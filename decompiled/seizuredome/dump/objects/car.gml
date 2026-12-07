// object car (index 15)
// sprite: sprite14
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=20
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) motion_add(point_direction(x,y,player.x,player.y),0.5)
image_angle=direction
if speed>10 speed=10
if round(random(1)) instance_create(x+lengthdir_x(64,image_angle-180),y+lengthdir_y(64,image_angle-180),smoke)
// --- end code ---

// ===== EVENT: collision with laser (type=4, subtype=37) =====
// --- code action ---
energie-=1
if energie<=0
{
if global.explup=1 
{
dir=random(45)
repeat (8)
{
my_id=instance_create(x,y,flame)
my_id.direction=dir
my_id.life=15
my_id.image_xscale=5
my_id.speed=16+random(10)
dir+=45
}
}
sound_play(explode)
court.rate=0.1
instance_destroy()
if global.explup=1 exit
repeat (50)
{
my_id=instance_create(x,y,blood_drop)
my_id.direction=random(360)
my_id.speed=6+random(7)
}
repeat (20)
{
my_id=instance_create(x,y,blood)
my_id.direction=random(360)
my_id.speed=6+random(7)
my_id.image_angle=my_id.direction
}
sound_play(explode)
}
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=12) =====
// --- code action ---
global.my_id=id
with other
{
motion_add(point_direction(global.my_id.x,global.my_id.y,x,y),0.6)
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=10) =====
// --- code action ---
global.my_id=id
with other
{
motion_add(point_direction(global.my_id.x,global.my_id.y,x,y),0.6)
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
my_id=instance_create(other.x,other.y,blood)
my_id.image_blend=make_color_hsv(random(50),random(255),255)
my_id.image_angle=point_direction(x,y,my_id.x,my_id.y)
if court.rate<0.03 
{
sound_play(hit) 
court.rate=0.03
}
repeat (2)
{
my_id=instance_create(other.x,other.y,blood_drop)
my_id.direction=random(360)
my_id.image_blend=make_color_hsv(random(50),random(255),255)
my_id.speed=6+random(7)
}
if global.bounce=0 {with other instance_destroy()} else other.direction=point_direction(x,y,other.x,other.y)
energie-=1
if energie<=0
{
if global.explup=1 
{
dir=random(45)
repeat (8)
{
my_id=instance_create(x,y,flame)
my_id.direction=dir
my_id.life=15
my_id.image_xscale=5
my_id.speed=16+random(10)
dir+=45
}
}
sound_play(explode)
court.rate=0.1
instance_destroy()
if global.explup=1 exit
repeat (20)
{
my_id=instance_create(other.x,other.y,smoke)
my_id.direction=random(360)
my_id.speed=3+random(4)
}
repeat (30)
{
my_id=instance_create(other.x,other.y,blood_drop)
my_id.image_blend=make_color_hsv(random(50),random(255),255)
my_id.direction=random(360)
my_id.speed=6+random(7)
}
repeat (20)
{
my_id=instance_create(other.x,other.y,blood)
my_id.image_blend=make_color_hsv(random(50),random(255),255)
my_id.direction=random(360)
my_id.speed=6+random(7)
my_id.image_angle=my_id.direction
}

}
// --- end code ---
