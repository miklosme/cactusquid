// object objEnemy2 (index 2)
// sprite: sprCenterSpr
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=8
friction=0.15
shot=0
image_speed=0.15
image_angle=random(360)
h=random(255)
v=155
image_xscale=0.9-random(0.2)
image_yscale=image_xscale
energie=16
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(h,100,v+60-4+random(8))
if vspeed=0
{
if shot=0
{
shot=1
dir=random(360)
repeat (6)
{
my_id=instance_create(x,y,objSegment)
my_id.master=id
my_id.image_angle=dir
my_id.segments=12
my_id.type=1
my_id.on=1
my_id.my_angle=dir
my_id.h=h
my_id.v=v-5
dir+=60
}
friction=0
vspeed=0
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprFace2,image_index,x,y,1,1,image_angle,c_white,image_alpha)
// --- end code ---
