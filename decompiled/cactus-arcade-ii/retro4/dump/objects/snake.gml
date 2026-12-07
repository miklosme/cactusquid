// object snake (index 8)
// sprite: sprite3
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=random(640)
my_y=random(480)
my_id=-1
energie=0
h=random(255)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,dead)
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
my_id.image_angle=image_angle
my_id.image_blend=image_blend
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(h,255,200+random(55))
if h+1<255 h+=1 else h=0
if instance_exists(my_id) and my_id>0
{
friction=0.02
image_angle=point_direction(x,y,my_id.x,my_id.y)
if point_distance(x,y,my_id.x,my_id.y)>image_xscale*32 {motion_add(image_angle,0.2) if speed>3 speed=3 dir=point_direction(my_id.x,my_id.y,x,y) x=my_id.x+lengthdir_x(image_xscale*32,dir) y=my_id.y+lengthdir_y(image_xscale*32,dir)}
}
else
{
friction=0
if point_distance(x,y,my_x,my_y)<25
{
my_x=random(640)
my_y=random(480)
}
motion_add(point_direction(x,y,my_x,my_y),0.2)
image_angle=direction
if speed>3 speed=3
}
// --- end code ---
