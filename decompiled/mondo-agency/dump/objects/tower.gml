// object tower (index 33)
// sprite: towermask
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if player.z<1000 {if !place_meeting(x,y,player) solid=1} else solid=0
if on=1 image_angle+=1
d3d_set_lighting(1)
d3d_light_define_point(1,x-500,y-500,player.z,10000,c_white)
d3d_light_enable(1,1)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(image_angle)
d3d_transform_add_translation(x,y,0)
d3d_set_shading(0)
start_y=-1000
repeat (20)
{
d3d_draw_cylinder(-64,-64,start_y,64,64,start_y+90,-1,1,1,1,12)
d3d_draw_cylinder(60,-60,start_y+100,-60,60,start_y+90,-1,1,1,1,12)
start_y+=100
}
d3d_set_shading(1)
d3d_draw_block(-5,-200,200,5,200,205,-1,1,1)
d3d_draw_block(-5,-200,405,5,200,400,-1,1,1)
d3d_draw_block(-5,200,600,5,-200,605,-1,1,1)
d3d_draw_block(5,-200,800,-5,200,805,-1,1,1)
d3d_transform_set_identity()
d3d_set_lighting(0)
// --- end code ---
