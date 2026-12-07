// object pillar3 (index 42)
// sprite: smallcircle
// mask: smallcircle
// parent: heightchanger
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
image_speed=0.2
z2=24
z1=0
sprite_index=cheat
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if player.z>z2-2.5 or player.z<z1-10 solid=0 else
{
if !place_meeting(x,y,player) solid=1 else {if player.z<z1 player.zspeed=0 else player.z=z2}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if point_distance(x,y,player.x,player.y)<35
{
turn_towards(point_direction(x,y,player.x,player.y),4)
}
draw_set_color(c_gray)
d3d_set_lighting(1)
d3d_light_define_point(1,x-28,y-28,36,100000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+28,y-28,36,100000,c_white)
d3d_light_enable(2,1)
d3d_light_enable(3,0)
d3d_draw_cylinder(x-6,y-6,0,x+6,y+6,1,-1,1,1,1,16)
draw_set_color(c_ltgray)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x,y,0)
d3d_draw_block(-4,-4,0,4,4,24,-1,1,1)
d3d_set_lighting(0)
d3d_set_fog(0,0,0,0)
draw_set_color(merge_color(c_white,c_gray,random(1)))
d3d_draw_wall(4.2,3,12,4.2,-3,6,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
with box on=0
// --- end code ---
