// object objMissile (index 9)
// sprite: sprMissile
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=300
parent=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.1)
if life>0 life-=1 else 
{
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objHit)
my_id.direction=dir
my_id.speed=4
dir+=45
}
instance_destroy()
sound_play(explode1)
}
if speed>3 speed=3
image_angle=direction
if round(random(3))=2
{
my_id=instance_create(x+lengthdir_x(4,direction-180),y+lengthdir_y(4,direction-180),objHit)
my_id.image_index=1+random(2)
my_id.image_angle=random(360)
my_id.direction=image_angle
my_id.speed=random(1)
}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=3) =====
// --- code action ---
if other.id=parent exit
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objHit)
my_id.direction=dir
my_id.speed=4
dir+=45
}
if other.energie>5 other.energie-=5 else {other.mine=0 with other instance_destroy()}
instance_destroy()
sound_play(explode1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_triangle(x+lengthdir_x(4,image_angle+150),y+lengthdir_y(4,image_angle+150),x+lengthdir_x(4,image_angle+210),y+lengthdir_y(4,image_angle+210),x+lengthdir_x(9,image_angle),y+lengthdir_y(9,image_angle),1)
// --- end code ---
