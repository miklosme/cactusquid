// object objPill (index 26)
// sprite: sprPill
// mask: -1
// parent: objEnemyProjectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=2
image_speed=0.15+random(0.1)
image_xscale=0.25
image_yscale=0.25
on=1
reload=random(2)
gravity=0.05
shot=0
target=-1101
friction=0.01
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<0.95 image_xscale+=0.02 else image_xscale=0.95
image_yscale=image_xscale
if shot=0 and length>0
{
shot=1
length-=1
my_id=instance_create(x,y,objPill)
my_id.target=id
my_id.direction=random(360)
my_id.speed=random(3)
my_id.length=length
}
if instance_exists(target)
{
dir=point_direction(x,y,target.x,target.y)
image_angle=dir
while point_distance(x,y,target.x,target.y)>32*image_xscale
{
x+=lengthdir_x(2,dir)
y+=lengthdir_y(2,dir)
motion_add(dir,0.1)
}
}
else 
{
direction+=-10+random(20)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
