// object ball (index 40)
// sprite: sprite24
// mask: sprite25
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_yellow else image_blend=global.color
reload=0
i=0
repeat 3
{
lastx[i]=x
lasty[i]=y
i+=1
}
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y,wall) move_outside_solid(270,4)
image_alpha=0.75+random(0.25)
if vspeed>0 and vspeed<2 vspeed=2
if vspeed<0 and vspeed>-2 vspeed=-2
if speed>6 speed=6
if !instance_exists(water) exit
if y>water.y {sound_play(elect) water.on=1}
if !instance_exists(generator) instance_destroy()
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with walker (type=4, subtype=32) =====
// --- code action ---
sound_play(shoot)
sound_play(hit)
dir=0 
repeat (6)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=60
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=30 
repeat (6)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=60
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}

if y<other.y-12 
{
direction=(point_direction(other.x,other.y,x,y)-90)*2+90
speed+=0.1
}
else move_bounce_all(0)
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
// --- code action ---
if reload=0
{
dir=direction-180
move_bounce_solid(0)
move_outside_solid(dir,1)
sound_play(shoot)
sound_play(hit)
dir=0 
repeat (6)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=60
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=30 
repeat (6)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=60
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
reload=2
}
else
{
if reload=1 direction=270
}
// --- end code ---
