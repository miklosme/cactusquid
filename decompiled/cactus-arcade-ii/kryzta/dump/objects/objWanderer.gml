// object objWanderer (index 14)
// sprite: sprMissile
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=300
parent=0
image_xscale=3
image_yscale=3
direction=point_direction(x,y,400,240)
speed=3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=direction
if life>0 life-=1
if round(random(2))=1
{
my_id=instance_create(x+lengthdir_x(8,direction-180),y+lengthdir_y(8,direction-180),objHit)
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
my_id=instance_create(x,y,objExplode)
my_id.direction=dir
my_id.speed=4
dir+=45
}
if other.energie>10 other.energie-=10 else {other.mine=0 with other instance_destroy()}
instance_destroy()
sound_play(explode1)
objGameplay.destroyed+=1
repeat (4)
{
my_id=instance_create(x+lengthdir_x(10,dir),y+lengthdir_y(10,dir),objMine)
dir+=90
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
direction-=1
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
direction+=1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if life<=0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_triangle(x+lengthdir_x(8,image_angle+150),y+lengthdir_y(8,image_angle+150),x+lengthdir_x(8,image_angle+210),y+lengthdir_y(8,image_angle+210),x+lengthdir_x(16,image_angle),y+lengthdir_y(16,image_angle),1)
// --- end code ---
