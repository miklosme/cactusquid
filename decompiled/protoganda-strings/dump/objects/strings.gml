// object strings (index 23)
// sprite: -1
// mask: -1
// parent: bg_object
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=8
z=-180
start=0
length=120+random(90)
width=25-random(10)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>455 instance_destroy()
/*if !instance_exists(player) 
{
if z=-180
{
if x>-600 x-=5 else start=1
}
if z<-180
{
if x<600 x+=5 else start=1
}
}*/
if y>-100
{
if start=0
{
my_id=instance_create(x+lengthdir_x(length,angle),y+lengthdir_y(length,angle),strings)
my_id.limit=limit
my_id.z=z
with my_id check_limit()
start=1
}
}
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
d3d_transform_add_rotation_x((angle-90)*2)
d3d_transform_add_rotation_z(angle)
d3d_transform_add_translation(x,y,z)
draw_set_color(global.fg_color)
d3d_draw_block(0,-width,-width,length,width,width,-1,8,2)
d3d_transform_set_identity()
d3d_light_enable(3,0)
d3d_light_enable(4,0)
// --- end code ---
