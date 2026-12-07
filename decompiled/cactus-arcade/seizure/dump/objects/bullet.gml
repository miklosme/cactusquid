// object bullet (index 3)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(5)
image_yscale=2
image_blend=make_color_hsv(random(60),random(255),255)
speed_add=5
if instance_number(bullet)>200 instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(20+random(40),random(155),255)
image_angle=direction
direction+=-2+random(4)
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

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
