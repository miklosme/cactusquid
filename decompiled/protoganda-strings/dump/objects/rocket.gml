// object rocket (index 19)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.5
image_yscale=0.5
z=0
homing=5
life=400+random(60)
friction=0.02
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<scale
{
image_xscale+=0.05
image_yscale=image_xscale
exit
}
friction=0
//if speed=0 motion_add(image_angle,1.6)
if homing>0 homing-=1 else
{
if instance_exists(player)
{
motion_add(point_direction(x,y,player.x,player.y),0.0675)
}
else speed+=0.0675
}

if speed>1.6 speed=1.6
if speed>0 {image_angle=direction if round(random(3))=1 {my_id=instance_create(x,y,smoke) my_id.speed=random(0.01) my_id.direction=random(360)}}
if life>0 life-=1 else {instance_destroy() instance_create(x,y,explosion) sound_play(sound1)}
// --- end code ---

// ===== EVENT: collision with pbullet (type=4, subtype=7) =====
// --- code action ---
instance_destroy()
instance_create(x,y,explosion)
sound_play(sound1)
with other instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(player) instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,900000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,900000,c_white)
d3d_light_enable(2,1)
d3d_set_hidden(0)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-90)
d3d_transform_add_rotation_z(image_angle)
d3d_transform_add_translation(x,y,0)
draw_set_color(c_white)
d3d_draw_cone(-0.5*image_xscale,-0.5*image_xscale,3*image_xscale,0.5*image_xscale,0.5*image_xscale,4*image_xscale,-1,1,1,0,8)
d3d_draw_cone(-1*image_xscale,-1*image_xscale,0*image_xscale,1*image_xscale,1*image_xscale,2*image_xscale,-1,1,1,0,8)
d3d_draw_cylinder(-0.5*image_xscale,-0.5*image_xscale,-0.2*image_xscale,0.5*image_xscale,0.5*image_xscale,3*image_xscale,-1,1,1,0,8)
d3d_transform_set_identity()
d3d_set_lighting(0)
d3d_set_hidden(1)
// --- end code ---
