// object bug (index 2)
// sprite: sprite2
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
scale=1+random(1)
image_xscale=scale+random(scale)
energie=3
image_blend=c_olive
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
x=x+lengthdir_x(image_xscale*16,image_angle)
y=y+lengthdir_y(image_xscale*16,image_angle)
my_id=instance_create(x,y,dead)
my_id.image_xscale=image_xscale
my_id.image_yscale=image_yscale
my_id.image_angle=image_angle
my_id.image_blend=image_blend
/*
dir=random(360)
my_id=instance_create(x,y,bullet)
first=my_id
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
repeat (13)
{
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
dir+=360/15
}
temp=my_id
my_id=instance_create(x,y,bullet)
my_id.my_id=temp
my_id.direction=dir
my_id.speed=3+random(4)
my_id.bomb=1
first.my_id=my_id
dir+=360/15
reload=50
my_id=-1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(color_get_hue(image_blend),color_get_saturation(image_blend),200+random(55))
if on=1
{
if image_xscale<scale*2 {image_xscale+=(scale/16) if instance_exists(player) turn(point_direction(x,y,player.x,player.y),3)} else on=0
}
if on=0
{
if image_xscale>scale {image_xscale-=(scale/16) x+=lengthdir_x(2*scale,image_angle) y+=lengthdir_y(2*scale,image_angle)} else on=1
}
image_yscale=scale
// --- end code ---
