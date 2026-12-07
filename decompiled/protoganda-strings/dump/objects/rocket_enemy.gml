// object rocket_enemy (index 21)
// sprite: sprite0
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
xangle=0
z=0
select=0
rotangle=0
size=0
test=0
energie=10
size2=1
on=1
if x<160 my_yangle=-180 else my_yangle=180
fired=1
my_id=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) {if round(random(80))=1 energie=0}
if energie<=0
{
global.master=id
with laser {if master=global.master instance_destroy()}
if on=1
{
sound_play(sound1)
on=0
gameplay.shake=2
atmosphere.flash=40
if round(random(10))=1 
{
repeat (round(1+random(1)))
{
my_id=instance_create(x,y,fragment)
my_id.direction=random(360)
my_id.speed=1+random(3)
}
}
repeat (32)
{
my_id=instance_create(other.x,other.y,spark)
my_id.direction=random(360)
my_id.speed=random(3)
}
dir=-45+random(90)
repeat (8)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=random(3)
my_id.image_angle=dir
dir+=45
}
}
if size2>0 size2-=0.02 else instance_destroy()
exit
}
if test<positions
{
if test>=1 {if my_yangle<0 my_yangle+=5 if my_yangle>0 my_yangle-=5}
if point_distance(x,y,get_x[test],get_y[test])>32 motion_add(point_direction(x,y,get_x[test],get_y[test]),0.025) else {i=0 fired=0 repeat (beams) {if myfired[i]=0 fired=1 i+=1} if fired>0 and test>0 {if speed>0 speed-=0.1 else speed=0} else {test+=1}}
} 
else speed+=0.025
if speed>1 speed=1

if y<20 or y>215 exit
if my_yangle=0 {if size<0.5 {size+=0.025 exit}} else exit
if speed>0 exit
i=0
fired=0
repeat beams
{
if reload1[i]>0 reload1[i]-=1 else reload1[i]=maxrel[i]
if reload1[i]<1 and myfired[i]=0
{
my_id=instance_create(x,y,rocket)
my_id.scale=myscale[i]
my_id.image_angle=270+bangle[i]
my_id.master=id
my_id.speed=2
my_id.direction=270+bangle[i]
my_id=instance_create(x,y,rocket)
my_id.scale=myscale[i]
my_id.image_angle=270-bangle[i]
my_id.master=id
my_id.speed=2
my_id.direction=270-bangle[i]
myfired[i]=1
}
i+=1
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if test>=positions instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,900000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,900000,c_white)
d3d_light_enable(2,1)
/*d3d_transform_set_identity()
d3d_transform_add_rotation_y(hspeed*8)
d3d_transform_add_rotation_z(-hspeed*8)
d3d_transform_add_translation(x,y,z)
i=0
repeat (parts*2)
{
d3d_draw_block(xpos[i]+xsize[i],ypos[i]+ysize[i],zpos[i]+zsize[i],xpos[i]-xsize[i],ypos[i]-ysize[i],zpos[i]-zsize[i],-1,1,1)
i+=1
}
d3d_transform_set_identity()*/

i=0
d3d_set_shading(1)
repeat (parts)
{
d3d_transform_set_identity()
draw_set_color(color[i])
yangle[i]+=turn[i]*abs(vspeed)*3
xangle[i]+=turn[i]*abs(hspeed)*3
d3d_transform_add_rotation_x(xangle[i])
d3d_transform_add_rotation_y(angle[i]+yangle[i])
d3d_transform_add_rotation_z(270+angle[i])
d3d_transform_add_translation(xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
d3d_transform_add_rotation_y(-hspeed*12+rotangle+my_yangle)
d3d_transform_add_rotation_z(hspeed*12)
d3d_transform_add_translation(x,y,z)
if type[i]=0 d3d_draw_cone(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1,1,8) else d3d_draw_block(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1)
d3d_transform_set_identity()
d3d_transform_set_identity()
draw_set_color(color[i])
d3d_transform_add_rotation_x(-xangle[i])
d3d_transform_add_rotation_y(angle[i]+yangle[i])
d3d_transform_add_rotation_z(270-angle[i])
d3d_transform_add_translation(-xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
d3d_transform_add_rotation_y(-hspeed*12+rotangle+my_yangle)
d3d_transform_add_rotation_z(hspeed*12)
d3d_transform_add_translation(x,y,z)
if type[i]=0 d3d_draw_cone(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1,1,8) else d3d_draw_block(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1)
d3d_transform_set_identity()
i+=1
}
d3d_set_shading(1)
/*
if energie>0
{
d3d_set_hidden(0)
d3d_set_shading(0)
draw_set_alpha(0.75+random(0.25))
draw_set_color(c_white)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(180)
d3d_transform_add_rotation_z(random(360))
d3d_transform_add_translation(x,y,z)
d3d_draw_ellipsoid(-6*size,-6*size,-6*size,6*size,6*size,6*size,-1,1,1,12)
d3d_transform_set_identity()
d3d_set_shading(1)
d3d_set_lighting(0)
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,7*size,c_red,c_black,0)
draw_set_blend_mode(bm_normal)
d3d_set_lighting(1)
d3d_set_hidden(1)
draw_set_alpha(1)
}*/
d3d_set_lighting(0)
// --- end code ---
