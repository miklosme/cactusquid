// object enemypiece (index 37)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
zspeed=0
zgravity=0.05
friction=0.01
start=1
gravity=0.15
gravity_direction=270
alarm[0]=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
direction+=-30+random(60)
speed=1+random(5)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>320 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=1 {start=0 exit}
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,9999999,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,9999999,c_white)
d3d_light_enable(2,1)
draw_set_color(color)
z-=zspeed
zspeed+=zgravity 
yangle+=hspeed*2
if zspeed<5 xangle+=zspeed else xangle+=5
yangle+=vspeed*2
if type=0 d3d_set_shading(1) else d3d_set_shading(0)
d3d_transform_set_identity()
if rotorder=0
{
d3d_transform_add_rotation_x(xangle)
d3d_transform_add_rotation_y(yangle)
d3d_transform_add_rotation_z(zangle)
}
if rotorder=1
{
d3d_transform_add_rotation_y(yangle)
d3d_transform_add_rotation_x(xangle)
d3d_transform_add_rotation_z(zangle)
}
if rotorder=2
{
d3d_transform_add_rotation_y(-90)
d3d_transform_add_rotation_x(xangle)
d3d_transform_add_rotation_y(yangle)
d3d_transform_add_rotation_z(zangle)
}
d3d_transform_add_translation(x,y,z)
if right=1
{
if type=0 d3d_draw_block(-xsize,-ysize*ycentered,-zsize,xsize*xcentered,ysize,zsize*zcentered,-1,1,1,)
if type=1 d3d_draw_ellipsoid(-xsize,-ysize*ycentered,-zsize,xsize*xcentered,ysize,zsize*zcentered,-1,1,1,12)
if type=2 d3d_draw_cone(-xsize,-ysize*ycentered,-zsize,xsize*xcentered,ysize,zsize*zcentered,-1,1,1,1,12)
if type=3 d3d_draw_cylinder(-xsize,-ysize*ycentered,-zsize,xsize*xcentered,ysize,zsize*zcentered,-1,1,1,1,12)
}
else
{
if type=0 d3d_draw_block(-xsize*xcentered,-ysize*ycentered,-zsize,xsize,ysize,zsize*zcentered,-1,1,1,)
if type=1 d3d_draw_ellipsoid(-xsize*xcentered,-ysize*ycentered,-zsize,xsize,ysize,zsize*zcentered,-1,1,1,12)
if type=2 d3d_draw_cone(-xsize*xcentered,-ysize*ycentered,-zsize,xsize,ysize,zsize*zcentered,-1,1,1,1,12)
if type=3 d3d_draw_cylinder(-xsize*xcentered,-ysize*ycentered,-zsize,xsize,ysize,zsize*zcentered,-1,1,1,1,12)
}
d3d_transform_set_identity()
if z<-9000 instance_destroy()
d3d_set_shading(1)
d3d_set_lighting(0)
// --- end code ---
