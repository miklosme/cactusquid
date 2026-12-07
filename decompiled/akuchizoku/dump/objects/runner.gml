// object runner (index 63)
// sprite: gunrun
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
shot=0
image_speed=0.2
image_yscale=4
image_xscale=4
energie=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
if sprite_index=gunrun or sprite_index=gunaim
{
repeat (8)
{
my_id=instance_create(x,y-32,coin)
my_id.speed=2+random(4)
my_id.direction=160-random(140)
}
my_id=instance_create(x,y,pickuprocket)
my_id.direction=80-random(20)
player_create.shake=8
player_create.exp1=1
sprite_index=gundie
image_index=1
image_speed=0.25
dir=0
my_id=instance_create(x+12,y-9*4,gundrop)
my_id.direction=45+random(90)
my_id.speed=2+random(2)
repeat (12)
{
my_id=instance_create(x,y-12*4,redsmoke)
my_id.direction=dir
my_id.speed=2
my_id.hspeed-=4
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
x-=4
if x<-60 instance_destroy()
exit
}
if x<my_x and sprite_index=gunrun {image_index+=0.1 x+=2} else 
{
if sprite_index=gunrun
{
with runner {if x<my_x and sprite_index=gunrun global.rtest=1}
if global.rtest=0
{
image_index=1
sprite_index=gunaim
}
}
else
{
if shot=0
{
x-=image_index*0.5
if image_index>=8 
{
my_speed=4
player_create.exp2=1
repeat (5)
{
my_id=instance_create(x,y-22*4,small_blood)
my_id.vspeed=-my_speed
my_id.hspeed=-my_speed*0.15
my_id.gravity_direction=270
my_id.gravity=0.05
my_speed+=0.5
}
shot=1
}
}
else {x-=4 if x<-60 instance_destroy()}
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=gunaim or sprite_index=gundie image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
global.rtest=0
// --- end code ---
