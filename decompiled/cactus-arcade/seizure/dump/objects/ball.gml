// object ball (index 12)
// sprite: sprite11
// mask: -1
// parent: hitable
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
friction=0.2
energie=10
image_blend=make_color_hsv(random(255),random(100),255)
life=600
master=-245
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=random(360)
if !instance_exists(player)
{
life=0
}
if !instance_exists(master)
{
if life>0 life-=1 else
{
if image_xscale>0 image_xscale-=0.02 else instance_destroy()
image_yscale=image_xscale
}
}
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=12) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.5)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
motion_add(other.direction,other.speed*0.05)
other.direction=point_direction(x,y,other.x,other.y)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(master) instance_destroy()
// --- end code ---
