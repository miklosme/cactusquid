// object rocket (index 108)
// sprite: rocket_spr
// mask: -1
// parent: new_enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=180
on=1
speed=3
energie=0
out=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
instance_create(x,y,smallest_explosion) sound_play(thunder)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(120,200,150+random(75))
if instance_exists(outlet) and on=1
{
motion_add(point_direction(x,y,instance_nearest(x,y,outlet).x,instance_nearest(x,y,outlet).y),0.125)
if speed>4 speed=4
}
image_angle=direction
instance_create(x,y,smoke)
// --- end code ---

// ===== EVENT: collision with outlet (type=4, subtype=112) =====
// --- code action ---
instance_destroy()
if other.energie-10>0 other.energie-=10 
else 
{
with other instance_destroy() 
instance_create(other.x,other.y,explosion)
sound_play(expl2_snd)
repeat (32)
{
my_id=instance_create(other.x-20+random(40),other.y-20+random(40),chunks)
my_id.direction=point_direction(other.x,other.y,my_id.x,my_id.y)
}
instance_create(x,y,screen_shake)
}
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=67) =====
// --- code action ---
if other.start=0 and other.image_index<9 and other.speed=0
{
with other instance_destroy()
instance_destroy()
}
else
{
if other.image_index=9 or other.speed>0 {instance_destroy()}
}
// --- end code ---

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
out=1 instance_destroy()
// --- end code ---
