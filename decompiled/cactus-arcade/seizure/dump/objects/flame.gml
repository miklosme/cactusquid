// object flame (index 38)
// sprite: smokspr
// mask: -1
// parent: laser
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_blend=make_color_hsv(random(30),random(255),255)
life=60
speed_add=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_xscale+=0.25 
image_yscale=image_xscale
image_blend=make_color_hsv(random(30),random(255),255)
if life>0 life-=1 else instance_destroy()
direction+=-image_xscale+random(image_xscale*2)
if global.home=1
{
if instance_exists(enemy)
{
target=instance_nearest(x,y,enemy)
motion_add(point_direction(x,y,target.x,target.y),speed_add)
speed_add+=0.025
}
if speed>8 speed=8
}
// --- end code ---

// ===== EVENT: collision with hitable (type=4, subtype=36) =====
// --- code action ---
other.energie+=0.75
motion_add(point_direction(other.x,other.y,x,y),0.225)
friction=0.2
// --- end code ---
