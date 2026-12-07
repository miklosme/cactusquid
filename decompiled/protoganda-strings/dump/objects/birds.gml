// object birds (index 25)
// sprite: -1
// mask: -1
// parent: bg_object
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
wingdir=0
my_dir=0

z=50-random(100)
xpos=-random(80)
wing_length1=3+random(4)
wing_width1=1+random(2)
neck_length=wing_width1+random(3)
neck_width=0.5+random(0.5)
head_width=neck_width+0.25+random(0.25)
head_length=head_width+random(1)
dir_add=-0.5+random(1)
direction=90
speed=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
direction+=dir_add
dir_add-=0.01-random(0.02)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if point_distance(x,y,160,120)>260 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_culling(0)
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,99999,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,99999,c_white)
d3d_light_enable(2,1)
speed=neck_length*0.5 
if y<-100 instance_destroy()
wingdir=lengthdir_x(60,my_dir)
my_dir+=8
draw_set_alpha(1)
draw_set_color(global.birdcolor)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(wingdir)
d3d_transform_add_rotation_z(direction-90+wingdir2)
d3d_transform_add_translation(x,y,z)
d3d_draw_floor(-wing_length1*2,-wing_width1,0,0,wing_width1,0,-1,1,1)
d3d_transform_set_identity()

d3d_transform_set_identity()
d3d_transform_add_rotation_y(-wingdir)
d3d_transform_add_rotation_z(direction-90-wingdir2)
d3d_transform_add_translation(x,y,z)
d3d_draw_floor(0,-wing_width1,0,wing_length1*2,wing_width1,0,-1,1,1)
d3d_transform_set_identity()

d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction-90)
d3d_transform_add_translation(x,y,z)
d3d_draw_floor(-neck_width,-neck_length*0.4,0,neck_width,neck_length,0,-1,1,1)
d3d_draw_floor(-head_width,-neck_length,0,head_width,-neck_length-head_length,0,-1,1,1)
d3d_transform_set_identity()
draw_set_alpha(1)
draw_set_color(c_white)
d3d_set_culling(1)
// --- end code ---
