// object arm (index 13)
// sprite: armspr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
energie=120
turn=0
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
my_id.speed=1+random(2)
}
gameplay.myscore+=600
gameplay.time+=600
instance_destroy()
sound_play(expl1)
}
}

image_angle+=turn

if reload>0 reload-=1 else 
{
reload=300
my_id=instance_create(x,y,enemybullet)
my_id.direction=image_angle
my_id.speed=3
}

if instance_exists(target)
{
if target.object_index=godhead {x=target.x y=target.y exit}
x=target.x+lengthdir_x(16*target.image_xscale,target.image_angle)
y=target.y+lengthdir_y(16*target.image_xscale,target.image_angle)
}
else
{
gravity_direction=90
gravity=0.2
turn=speed
}
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=0) =====
// --- code action ---
with other instance_destroy()
if other.type=1 exit
if energie>0 energie-=other.image_xscale*0.25 else 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=2
}
gameplay.time+=30
gameplay.myscore+=30
instance_destroy()
sound_play(expl1)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if speed>0 instance_destroy()
// --- end code ---
