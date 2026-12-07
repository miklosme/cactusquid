// object baby (index 9)
// sprite: sprite12
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
my_speed=1+random(1)
energie=12
friction=0.1
my_ball=instance_create(x,y,ball)
my_ball.master=id
reload=0
image_speed=0.1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=merge_color(background_color,c_white,0.15)
if instance_exists(my_ball)
{
if reload>0 reload-=1
if point_distance(x,y,my_ball.x,my_ball.y)<128 and my_ball.speed<8 and reload=0
{
if instance_exists(player) turn_towards_slow(point_direction(x,y,player.x,player.y)) else turn_towards_slow(point_direction(x,y,my_ball.x,my_ball.y))
my_ball.x=x+lengthdir_x(68,image_angle)
my_ball.y=y+lengthdir_y(68,image_angle)
motion_add(my_ball.direction,my_ball.speed*0.25)
my_ball.speed=0
if instance_exists(player)
{
if point_distance(x,y,player.x,player.y)<240 and round(image_angle*0.1)=round(point_direction(x,y,player.x,player.y)*0.1)
{
my_ball.direction=image_angle
my_ball.speed=12
court.rate=0.1
sound_play(toss)
}
}
}
else turn_towards_slow(point_direction(x,y,my_ball.x,my_ball.y))
}
x+=lengthdir_x(my_speed,image_angle)
y+=lengthdir_y(my_speed,image_angle)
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

// ===== EVENT: collision with baby (type=4, subtype=9) =====
// --- code action ---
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
