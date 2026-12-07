// object rocket (index 40)
// sprite: sprite28
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
life=180
dir_change=-1+random(2)
image_xscale=2
image_yscale=2
speed_add=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=direction
if round(random(10))=2 dir_change=-1+random(2)
direction+=dir_change
if round(random(3))=2 instance_create(x,y,smoke)
if global.home=1
{
if instance_exists(enemy)
{
target=instance_nearest(x,y,enemy)
motion_add(point_direction(x,y,target.x,target.y),speed_add)
speed_add+=0.025
}
if speed>25 speed=25
}
// --- end code ---

// ===== EVENT: collision with hitable (type=4, subtype=36) =====
// --- code action ---
instance_destroy()
sound_play(explode2)
dir=random(360)
repeat (10)
{
my_id=instance_create(x,y,flame)
my_id.direction=dir
my_id.speed=8+random(4)
my_id.image_xscale=5
my_id.image_yscale=5
my_id.life=15
dir+=36
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
