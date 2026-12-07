// object legball (index 20)
// sprite: smallcircle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_red
alarm[0]=10
amount=1
on=0
length=0
legdir=0
z=0
sndreload=0
scale=1
dead=0
image_xscale=0.5
image_yscale=0.5
zspeed=0
life=1000
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if z+zspeed>0 {z+=zspeed zspeed-=0.05} else {zspeed=0 z=0}

if dead=1 exit
if point_distance(x,y,player.x,player.y)<40
if round(point_direction(x,y,player.x,player.y)*0.1)=round(direction*0.1)
{
if z=0 {zspeed=1 sound_play(jump2)}
}
if life>0 life-=1 else dead=1
// --- end code ---

// ===== EVENT: collision with wall_rot2 (type=4, subtype=26) =====
// --- code action ---
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: collision with wall_rot (type=4, subtype=25) =====
// --- code action ---
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: collision with legball (type=4, subtype=20) =====
// --- code action ---
if dead=0 motion_add(point_direction(other.x,other.y,x,y),0.3)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=14) =====
// --- code action ---
if bullet.z<z+5 and bullet.z>z and dead=0
{
dead=1
with other {my_id=instance_create(x,y,hit) my_id.z=z instance_destroy()}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=1
{
if dead=0
{
if amount>0 amount-=0.05
}
else {if z=0 {if scale=1 sound_play(bugdie) amount=1}}
image_blend=merge_color(make_color_hsv(0,0,45),c_red,amount)
if length<1.4 length+=0.2 else
{
if z=0 motion_add(point_direction(x,y,player.x,player.y),0.2)
if speed>2.5 speed=2.5
}
}
if dead=1 and z=0
{
speed=0
if scale>0 scale-=0.15 else {repeat (3) {instance_create(x-1+random(2),y-1+random(2),floorblood)} instance_destroy()}
}
draw_set_color(image_blend)
d3d_set_lighting(1)
d3d_light_define_point(1,x-16,y-16,16,100000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction+90)
d3d_transform_add_scaling(1,1,scale)
d3d_transform_add_translation(x,y,z+length*scale)
d3d_draw_ellipsoid(-2,-2,0,2,2,4,-1,1,1,12)
d3d_transform_set_identity()

d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_rotation_x(lengthdir_y(45,legdir))
d3d_transform_add_scaling(1,1,scale)
d3d_transform_add_translation(x,y,z+length*scale)
d3d_draw_block(-0.15,-0.5,2-length*2,0.15,-0.2,2,-1,1,1)
d3d_transform_set_identity()

d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_rotation_x(-lengthdir_y(45,legdir))
d3d_transform_add_scaling(1,1,scale)
d3d_transform_add_translation(x,y,z+length*scale)
d3d_draw_block(-0.15,0.2,2-length*2,0.15,0.5,2,-1,1,1)
d3d_transform_set_identity()
d3d_set_lighting(0)
if z=0 legdir+=speed*15

if amount>0
{

d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction+90)
d3d_transform_add_scaling(1,1,scale)
d3d_transform_add_translation(x,y,z+length*scale)
draw_set_alpha(amount)
d3d_set_fog(0,0,0,0)
d3d_draw_ellipsoid(-2.05,-2.05,-0.05,2.05,2.05,4.05,-1,1,1,12)
d3d_set_fog(1,background_color,0,player.dist)
d3d_transform_set_identity()

draw_set_alpha(1)
}
// --- end code ---
