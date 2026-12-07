// object segment (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
factor=1
reload=100
my_las=999999999999999999
my_id=-1
image_index=1
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(my_las)
{
my_las.x=x+lengthdir_x(128,image_angle)
my_las.y=y+lengthdir_y(128,image_angle)
}
if gravity>0 
{
if x>700 or x<-60 or y>700 or y<-100 instance_destroy()
if split=3
{ 
if hspeed>0 image_angle+=speed else image_angle-=speed
if round(random(1))=0 
{
my_id=instance_create(x,y,blip) 
my_id.image_speed-=random(0.5)
my_id.gravity=0.15 
my_id.gravity_direction=90
}
}
if split=2 or split=1
{
if hspeed>0 image_angle+=speed*0.5 else image_angle-=speed*0.5
if round(random(1))=0 
{
repeat (4)
{
my_id=instance_create(x-10+random(20),y-10+random(20),blip) 
my_id.image_speed-=random(0.5)
my_id.gravity=0.15 
my_id.gravity_direction=90
my_id.speed=random(3)
my_id.direction=random(360)
}
}
} 
exit
}
if !instance_exists(master) {instance_destroy() exit}

if split>1
{
x=master.x+lengthdir_x(length,master.image_angle)
y=master.y+lengthdir_y(length,master.image_angle)
image_angle=master.image_angle+dir*master.factor
}
else
{
x=master.x+my_x
y=master.y+my_y
image_angle=(dir-270)*master.factor+270
}
if instance_exists(player) {if image_alpha<1 image_alpha+=0.05 if image_alpha>-0.05 and image_alpha-0.05<-0.05 bg_obj.app=1} else {if image_alpha>0 image_alpha-=0.05 else instance_destroy()}
if split=3
{
if !instance_exists(gun)
{
if image_alpha<1 exit
if reload>0 {reload-=1 exit} 
start_speed=1
reload=200
bg_obj.enshoot4=1
my_x=x+lengthdir_x(24,image_angle)
my_y=y+lengthdir_y(24,image_angle)
repeat (3)
{
my_id=instance_create(my_x,my_y,bullet)
my_id.direction=image_angle
my_id.speed=start_speed
start_speed+=0.5
}
exit
}
}

if split=2 and global.split3=0
{
if reload>0 {reload-=1 exit}
reload=200
bg_obj.enshoot3=1
my_id=instance_create(x+lengthdir_x(54,image_angle),y+lengthdir_y(54,image_angle),hbullet)
my_id.direction=image_angle
my_id.speed=2
exit
}

if split=1 and global.split2=0
{
if reload>0 {reload-=1 exit}
reload=110
bg_obj.enshoot=1
if place_meeting(x,y,player) {with player {instance_destroy() dir=0 repeat 12 {my_id=instance_create(x,y,blip) my_id.direction=dir my_id.speed=3 dir+=30}}}
my_las=instance_create(x+lengthdir_x(128,image_angle),y+lengthdir_y(128,image_angle),laser_grow)
my_las.master=id
}
// --- end code ---
