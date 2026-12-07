// object hitbox2 (index 12)
// sprite: sprite5
// mask: sprite6
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=image_angle+45
repeat (4)
{
my_id=instance_create(x+lengthdir_x(11,dir),y+lengthdir_y(11,dir),debris)
my_id.direction=dir
my_id.speed=4
my_id.image_angle=image_angle
dir+=90
}
number=3+round(random(5))
dir=random(360)
repeat (number)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=4+random(12)
dir+=360/number
}
repeat (15+random(10))
{
my_id=instance_create(x-40+random(80),y-40+random(80),blip)
my_id.image_speed=0.3+random(0.7)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
}
// --- end code ---

// ===== EVENT: collision with lethal2 (type=4, subtype=20) =====
// --- code action ---
if player.invincible>0 exit
instance_destroy()
with player instance_destroy()
// --- end code ---
