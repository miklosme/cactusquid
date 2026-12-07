// object chainman (index 33)
// sprite: sprite24
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
friction=0.2
my_speed=2
energie=4
alarm[0]=1
my_x=random(800)
my_y=random(600)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if instance_exists(player) and round(random(2))=1
{
my_x=player.x
my_y=player.y
}
else
{
my_x=random(800)
my_y=random(600)
}
alarm[0]=60
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(master)
{
friction=0
if instance_exists(player)
motion_add(point_direction(x,y,my_x,my_y),0.2)
image_angle=direction
image_speed=0.2
}
else
{
friction=0.1
if point_distance(x,y,master.x,master.y)>100
{
dir=point_direction(master.x,master.y,x,y)
motion_add(dir-180,(point_distance(x,y,master.x,master.y)-100)*0.1)
x=master.x+lengthdir_x(100,dir)
y=master.y+lengthdir_y(100,dir)
image_angle=dir-180
image_speed=0.2
}
}
if speed>2 speed=2

image_blend=merge_color(background_color,c_white,0.15)
// --- end code ---

// ===== EVENT: collision with laser (type=4, subtype=37) =====
// --- code action ---
energie-=1
if energie<=0
{
sound_play(explode)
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

}
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=12) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.5)
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=10) =====
// --- code action ---
//if other.object_index=object_index exit
motion_add(point_direction(other.x,other.y,x,y),0.5)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
motion_add(other.direction,other.speed*0.05)
my_id=instance_create(other.x,other.y,blood)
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
my_id.speed=6+random(7)
}
if global.bounce=0 {with other instance_destroy()} else other.direction=point_direction(x,y,other.x,other.y)
energie-=1
if energie<=0
{
sound_play(explode)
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
court.rate=0.1
instance_destroy()
if global.explup=1 exit
repeat (50)
{
my_id=instance_create(other.x,other.y,blood_drop)
my_id.direction=random(360)
my_id.speed=6+random(7)
}
repeat (20)
{
my_id=instance_create(other.x,other.y,blood)
my_id.direction=random(360)
my_id.speed=6+random(7)
my_id.image_angle=my_id.direction
}

}
// --- end code ---
