// object objEnemy4 (index 14)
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
energie=16
reload=0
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
i=0
repeat (4)
{
my_id[i]=instance_create(x,y,objSegment)
my_id[i].master=id
my_id[i].image_angle=dir
my_id[i].segments=-1
my_id[i].type=0
my_id[i].on=1
my_id[i].my_angle=dir
my_id[i].h=h
my_id[i].v=v-5
dir+=90
i+=1
}
friction=0
}
}
if friction=0 
{
if x<320 image_angle+=1 else image_angle-=1
if reload>0 {reload-=1 exit}
reload=8
i=0
repeat (4)
{
with my_id[i] 
{
if image_xscale>=1
{
my_id=instance_create(x+lengthdir_x(64,image_angle),y+lengthdir_y(64,image_angle),objCenterTrail)
my_id.direction=image_angle
my_id.image_xscale=0.2+random(0.05)
my_id.image_yscale=my_id.image_xscale
my_id.color1=c_fuchsia
my_id.color2=c_white
my_id.speed=3
my_id.gravity=0
}
}
i+=1
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_sprite_ext(sprFace4,image_index,x,y,1,1,image_angle,c_white,image_alpha)
// --- end code ---
