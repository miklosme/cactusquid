// object ladder (index 18)
// sprite: -1
// mask: -1
// parent: bg_object
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
angle=-15+random(30)
vspeed=6
z=-180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>400 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_hidden(1)
d3d_set_lighting(1)
d3d_light_define_point(1,x-240,y-80,z+100,90000000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+240,y+80,z+100,90000000,c_white)
d3d_light_enable(2,1)
d3d_light_define_point(3,x-100,y-80,z+80,90000000,c_white)
d3d_light_enable(3,1)
d3d_light_define_point(4,x+100,y+80,z+80,90000000,c_white)
d3d_light_enable(4,1)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(angle)
d3d_transform_add_translation(x,y,z)
draw_set_color(c_white)
d3d_draw_block(-210,-25,-25,210,25,25,-1,8,2)
d3d_transform_set_identity()
d3d_light_enable(3,0)
d3d_light_enable(4,0)
// --- end code ---
