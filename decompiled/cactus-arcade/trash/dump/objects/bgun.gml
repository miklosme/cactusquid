// object bgun (index 12)
// sprite: gun
// mask: -1
// parent: enemy
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.05
image_speed=0
start=1
energie=30
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
if round(random(60))=1 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
instance_destroy()
if round(random(6))=1 explode()
}
}
image_alpha=0.7+random(0.3)
if start=0
{
y=my_y
visible=1
if image_xscale<abs(image_yscale) image_xscale+=0.05 else 
{
my_id=instance_create(x+lengthdir_x(28*image_xscale,image_angle),y+lengthdir_y(28*image_xscale,image_angle),enemybullet)
my_id.speed=3
my_id.direction=image_angle
start=1
}
}
else
{
image_angle+=turn
if image_xscale>0.05 image_xscale-=0.05 else {y=-1000 visible=0}
}
if reload>0 reload-=1 else {reload=300 start=0}
// --- end code ---

// ===== EVENT: collision with shot2 (type=4, subtype=24) =====
// --- code action ---
with other instance_destroy()
if image_xscale<=0 exit
if energie>0 energie-=2 else 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=12
gameplay.myscore+=12
instance_destroy()
explode()
}
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=0) =====
// --- code action ---
with other instance_destroy()
if image_xscale<=0 exit
if other.type=1 exit
if energie>0 energie-=other.image_xscale*0.25 else 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=12
gameplay.myscore+=12
instance_destroy()
explode()
}
with other instance_destroy()
// --- end code ---
