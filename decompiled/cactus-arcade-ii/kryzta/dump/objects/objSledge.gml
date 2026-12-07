// object objSledge (index 11)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=3
on=0
life=2000
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1
{
target=instance_nearest(x,y,objEnemy)
if point_distance(x,y,target.x,target.y)<60 motion_add(point_direction(x,y,target.x,target.y),0.2) else motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.2)
if speed>1.7 speed=1.7
}
else {if life>0 life-=0.5}
if life>0 life-=0.5 else {if energie>0.05 energie-=0.05 else instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=3) =====
// --- code action ---
move_bounce_all(0)
if on=0 exit
with other {my_id=instance_create(x,y,objExplode) my_id.image_angle=direction if energie>10 energie-=10 else instance_destroy()}

dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objExplode)
my_id.direction=dir
my_id.speed=4
my_id.image_angle=dir
dir+=45
} instance_destroy()
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=1) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_circle(x,y,(energie+1)*2,1)
if on=0 exit
dir=point_direction(x,y,objPlayer.x,objPlayer.y)
alpha=draw_get_alpha()
draw_set_alpha(0.2+random(0.1))
draw_line(x+lengthdir_x((energie+1)*2,dir),y+lengthdir_y((energie+1)*2,dir),objPlayer.x,objPlayer.y)
draw_set_alpha(alpha)
// --- end code ---
