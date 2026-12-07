// object enemy1 (index 5)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=10
start=0
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
if round(random(60))=1 
{
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
instance_destroy()
explode()
}
}
if shots>40 shots=40
if x<target_x and start=0 {if hspeed<3 hspeed+=0.2}
if x>target_x and start=0 {if hspeed>-3 hspeed-=0.2}
if y<target_y and start=0 {if vspeed<3 vspeed+=0.2}
if speed>3 speed=3
if y>target_y start=1
if start=1
{
image_alpha=random(1)
if shots>0 
{
if speed>0 speed-=0.1 else speed=0
image_angle+=turn
if reload<=0
{
reload=maxreload
shots-=1
my_id=instance_create(x+lengthdir_x(16*image_yscale,image_angle-90),y+lengthdir_y(16*image_yscale,image_angle-90),enemybullet)
my_id.speed=3
my_id.direction=image_angle-90
}
else reload-=1
}
else motion_add(image_angle-90,0.1)
}
else
{
image_angle=-hspeed*12
}
// --- end code ---

// ===== EVENT: collision with shot2 (type=4, subtype=24) =====
// --- code action ---
instance_create(other.x,other.y,explosion)
if energie>0 energie-=2 else 
{
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=10
gameplay.myscore+=10
instance_destroy()
explode()
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=0) =====
// --- code action ---
if start<1 exit
if other.type=1 exit
if round(random(2))=0
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
if energie>0 energie-=other.image_xscale*0.1 else 
{
repeat (10)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=10
gameplay.myscore+=10
instance_destroy()
explode()
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if start=1 instance_destroy()
// --- end code ---
