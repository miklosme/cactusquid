// object boss (index 0)
// sprite: sprite0
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
xangle=0
z=0
select=0
z=100
rotangle=0
size=0
energie=200
size2=1
on=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if number=0 
{
/*instance_create(160,175,player)

my_id=instance_create(160,-150,strings)
my_id.limit=60
with my_id check_limit()
my_id=instance_create(160,-150,strings)
my_id.z=-340
my_id.limit=400
with my_id check_limit()*/
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) and number>0 {if round(random(80))=1 energie=0}
if energie<=0
{
if on=1
{
on=0
gameplay.shake=4
atmosphere.flash=80
sound_play(sound0)
sound_play(sound1)
repeat (round(1+random(5)))
{
my_id=instance_create(x,y,fragment)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
repeat (64)
{
my_id=instance_create(other.x,other.y,spark)
my_id.direction=random(360)
my_id.speed=random(3)
}
dir=-45+random(90)
repeat (32)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=2+random(1)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=22.5
}
dir=-45+random(90)
repeat (16)
{
my_id=instance_create(x,y,explosion)
my_id.direction=dir
my_id.speed=random(0.5)
my_id.image_angle=dir
my_id.gravity=0
my_id.friction=0
dir+=45
}
}
if size2>0 size2-=0.02 else instance_destroy()
exit
}

if y<70 
{
vspeed=2
z=-point_distance(x,y,160,70)*1.25
rotangle=point_distance(x,y,160,70)*2
}
else if vspeed>0 vspeed-=0.05

if speed>0 exit
if size<1 {size+=0.025 exit}
i=0
repeat beams
{
bangle[i]+=turn[i]
if reload1[i]>0 reload1[i]-=1 else reload1[i]=maxrel1[i]
if reload1[i]<thresh[i]
{
xangle[i]+=turn[i]
if reload2[i]>0 {reload2[i]-=1 exit}
sound_play(sound3)
reload2[i]=maxrel2[i]
my_id=instance_create(x+xpos[i],y+ypos[i],bullet)
my_id.direction=270+bangle[i]
my_id.speed=bspeed[i]
my_id=instance_create(x-xpos[i],y+ypos[i],bullet)
my_id.direction=270-bangle[i]
my_id.speed=bspeed[i]
}
else yangle[i]+=turn[i]
i+=1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,999999,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,999999,c_white)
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
repeat (parts)
{
d3d_transform_set_identity()
//draw_set_color(color[i])
draw_set_color(make_color_hsv(23,35*global.bwoff,255))
d3d_transform_add_rotation_x(xangle[i])
d3d_transform_add_rotation_y(angle[i]+yangle[i])
d3d_transform_add_rotation_z(270+angle[i])
d3d_transform_add_translation(xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
d3d_transform_add_rotation_y(-hspeed*12+rotangle)
d3d_transform_add_rotation_z(hspeed*12)
d3d_transform_add_translation(x,y,z)
d3d_draw_block(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1)
d3d_transform_set_identity()
d3d_transform_set_identity()
draw_set_color(make_color_hsv(23,35*global.bwoff,255))
d3d_transform_add_rotation_x(-xangle[i])
d3d_transform_add_rotation_y(angle[i]+yangle[i])
d3d_transform_add_rotation_z(270-angle[i])
d3d_transform_add_translation(-xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
d3d_transform_add_rotation_y(-hspeed*12+rotangle)
d3d_transform_add_rotation_z(hspeed*12)
d3d_transform_add_translation(x,y,z)
d3d_draw_block(-xsize[i]*size2,-ysize[i]*size2,-zsize[i]*size2,xsize[i]*size2,ysize[i]*size2,zsize[i]*size2,-1,1,1)
d3d_transform_set_identity()
i+=1
}
if energie>0
{
d3d_set_hidden(0)

i=0 
d3d_set_lighting(0)
if number>0
{
repeat (parts)
{
draw_set_blend_mode(bm_normal)
draw_sprite_ext(sprite0,0,-xpos[i]+x,ypos[i]+y,size*0.2,size*0.2,0,c_white,1)
draw_sprite_ext(sprite0,0,xpos[i]+x,ypos[i]+y,size*0.2,size*0.2,0,c_white,1)
draw_set_blend_mode(bm_add)
draw_circle_color(-0.5-xpos[i]+x,-0.5+ypos[i]+y,size*2,c_red,c_black,0)
draw_circle_color(-0.5+xpos[i]+x,-0.5+ypos[i]+y,size*2,c_red,c_black,0)
i+=1
}
}
d3d_set_shading(0)
d3d_set_lighting(1)
draw_set_blend_mode(bm_normal)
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
}
d3d_set_lighting(0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if number=0 and size>=1 and atmosphere.menu=0
{
atmosphere.intro_level=1
atmosphere.my_level=0
if global.first=1 {global.first=0 pause()} 
}
// --- end code ---
