// object flyer (index 4)
// sprite: sprite3
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_xscale=0.5+random(1)
image_yscale=0.5+random(image_xscale-0.5)
energie=2
image_blend=c_fuchsia
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,dead)
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
my_id.image_angle=image_angle
my_id.image_blend=image_blend
dir=random(360)
my_id=instance_create(x,y,bullet)
first=my_id
my_id.direction=dir
my_id.speed=3+random(4)
dir+=360/5
repeat (3)
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
dir+=360/15
}
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
first.my_id=my_id
dir+=360/5
reload=50
my_id=-1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(255),color_get_saturation(image_blend),200+random(55))
motion_add(image_angle,0.2)
if instance_exists(player) turn(point_direction(x,y,player.x,player.y),2)
if speed>3 speed=3
// --- end code ---
