// object door (index 4)
// sprite: -1
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=1
image_index=1
z=0
size=0
sprite_index=gradient
// --- end code ---

// ===== EVENT: collision with heightchanger (type=4, subtype=3) =====
// --- code action ---
exit z=other.z2
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_index=14.6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_gray)
d3d_set_lighting(1)
if room=infected_level or room=shields_level 
{
d3d_light_define_point(1,x-10,y-10,z+10,40,c_white)
d3d_light_define_point(3,x+10,y-10,z+10,40,c_white)
d3d_light_define_point(2,x+26,y+26,z+10,40,c_white)
}
else
{
d3d_light_define_point(1,x-10,y-10,z+10,9000000,c_white)
d3d_light_define_point(3,x+10,y-10,z+10,9000000,c_white)
d3d_light_define_point(2,x+26,y+26,z+10,9000000,c_white)
}
d3d_light_enable(1,1)
d3d_light_enable(2,1)
d3d_light_enable(3,1)
d3d_draw_cylinder(x-4,y-4,z,x+4,y+4,z+1*size,-1,1,1,1,16)
d3d_set_lighting(0)
if on=1
{
d3d_set_fog(0,0,0,0)
draw_set_blend_mode(bm_add)
d3d_set_culling(1)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(point_direction(x,y,player.x,player.y))
d3d_transform_add_translation(x,y,z)
d3d_draw_cylinder(3,3,1,-3,-3,1+20*size,sprite_get_texture(sprite_index,image_index),3,1,0,16)
d3d_transform_set_identity()
draw_set_blend_mode(bm_normal)
d3d_set_culling(0)
d3d_set_fog(1,background_color,0,player.dist)
}
if size<1 size+=0.05
// --- end code ---
