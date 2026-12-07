// object normal_enemy (index 40)
// sprite: sprite0
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
name=""
author=""
xangle=0
z=0
select=0
rotangle=0
size=0
energie=1000
size2=1
on=1
test=0
parts=0
beams=0
current=-1
number=0
maxspeed=1.25
speedadd=0.05
enemyanglespeed=0
enemyangle=0
enemyanglerelative=0
movement=2
waypoints=0
random_x=40+random(240)
random_y=40+random(50)
create_random_boss()
next=8
restart=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if restart=1 exit
if atmosphere.time>0 and global.enemies=0 gameplay.level+=round(next) else gameplay.level+=1
if global.enemies=0 {if round(next)>1 {atmosphere.enemyskip=round(next)-1 atmosphere.skipalpha=1 atmosphere.losealpha=0}}
instance_create(160,-10,normal_enemy)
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
if next>1 next-=0.01
if bgamount<1
{
bgamount+=0.01
background_color=merge_color(prev_color,bg_color,bgamount)
}

if fgamount<1 
{
fgamount+=0.01
global.fg_color=merge_color(prev_fgcolor,fg_color,fgamount)
global.birdcolor=merge_color(prev_birdcolor,birdcolor,fgamount)
}
if !instance_exists(player)
{
if y>-120 vspeed-=0.1 //else {gameplay.level=-1 instance_destroy() instance_create(160,175,player)}
exit
}
i=0
repeat beams
{
custom_shoot_normal()
i+=1
}
target_missile_slow()
if enemyanglerelative=1 enemyangle+=enemyanglespeed*hspeed else enemyangle+=enemyanglespeed

//if !instance_exists(player) and number>0 {if round(random(80))=1 energie=0}
if energie<=0
{
atmosphere.time+=10
global.my_score+=10
if on=1
{
on=0
gameplay.shake=4
//atmosphere.flash=20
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

if movement=0
{
if waypoints>0
{
if test<waypoints
{
//if test>=1 {if my_yangle<0 my_yangle+=5 if my_yangle>0 my_yangle-=5}
if point_distance(x,y,get_x[test],get_y[test])>32 motion_add(point_direction(x,y,get_x[test],get_y[test]),speedadd) else test+=1
} 
else test=0
}
else {if speed>0 speed-=0.05 else speed=0}
}

if movement=1
{
if point_distance(x,y,random_y,random_x)>48 motion_add(point_direction(x,y,random_x,random_y),speedadd) 
if point_distance(x,y,random_y,random_x)<64 {randomize() random_x=40+random(240) random_y=60+random(50)}
if round(random(120))=1 {randomize() random_x=40+random(240) random_y=60+random(50)}
}

if movement=2
{
if y<70 
{
vspeed=2
}
else if vspeed>0 vspeed-=0.05
}

if speed>maxspeed speed=maxspeed
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,9999999,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,9999999,c_white)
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
if energie<elimit1[i] {if limitsize[i]<1 limitsize[i]+=0.02} else {limitsize[i]=0}
if energie<elimit2[i] and energie>0 {limitsize[i]=0 if exists[i]=1 {exists[i]=0 create_falling_piece()}} else {if energie>0 exists[i]=1}
custom_rotate_piece()
if limitsize[i]>0 and exists[i]=1
{
if connect[i]>-1 and connect[i]<parts-1 
{
mirroring[i]=mirroring[connect[i]]
if connect[i]<i or connect[i]>i
{
if connection[i]=0 //{d3d_transform_add_translation(xpos[connect[i]]-lengthdir_x(lengthdir_x(xsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7),ypos[connect[i]]-lengthdir_y(lengthdir_x(xsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7),zpos[connect[i]]+lengthdir_y(xsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]])*(8-size2*7))}
{
xpos[i]=xpos[connect[i]]-lengthdir_x(lengthdir_x(xsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7)
ypos[i]=ypos[connect[i]]-lengthdir_y(lengthdir_x(xsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7)
zpos[i]=zpos[connect[i]]+lengthdir_y(xsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]])*(8-size2*7)
}
if connection[i]=1 //{d3d_transform_add_translation(xpos[connect[i]]+lengthdir_x(lengthdir_x(ysize[connect[i]],xangle[connect[i]]+xangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]]-90)*(8-size2*7),ypos[connect[i]]+lengthdir_y(lengthdir_x(ysize[connect[i]],xangle[connect[i]]+xangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]]-90)*(8-size2*7),zpos[connect[i]]+lengthdir_y(ysize[connect[i]],xangle[connect[i]]+xangle2[connect[i]])*(8-size2*7))}
{
xpos[i]=xpos[connect[i]]+lengthdir_x(lengthdir_x(ysize[connect[i]]*limitsize[connect[i]],xangle[connect[i]]+xangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]]-90)*(8-size2*7)
ypos[i]=ypos[connect[i]]+lengthdir_y(lengthdir_x(ysize[connect[i]]*limitsize[connect[i]],xangle[connect[i]]+xangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]]-90)*(8-size2*7)
zpos[i]=zpos[connect[i]]+lengthdir_y(ysize[connect[i]]*limitsize[connect[i]],xangle[connect[i]]+xangle2[connect[i]])*(8-size2*7)
}
if connection[i]=2 //{d3d_transform_add_translation(xpos[connect[i]]-lengthdir_x(lengthdir_x(zsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7),ypos[connect[i]]-lengthdir_y(lengthdir_x(zsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7),zpos[connect[i]]+lengthdir_y(zsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]])*(8-size2*7))}
{
xpos[i]=xpos[connect[i]]-lengthdir_x(lengthdir_x(zsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7)
ypos[i]=ypos[connect[i]]-lengthdir_y(lengthdir_x(zsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]]),angle[connect[i]]+angle2[connect[i]])*(8-size2*7)
zpos[i]=zpos[connect[i]]+lengthdir_y(zsize[connect[i]]*limitsize[connect[i]],yangle[connect[i]]+yangle2[connect[i]])*(8-size2*7)
}
}
}
d3d_set_shading(smooth[i])
d3d_transform_set_identity()
draw_set_color(make_color_hsv(hue[i],sat[i],val[i]))
draw_set_alpha(alpha[i])
if mirroring[i]=0 or mirroring[i]=1
{
if rotorder[i]=0
{
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_y(yangle[i]+yangle2[i])
d3d_transform_add_rotation_z(angle[i]+angle2[i])
}
if rotorder[i]=1
{
d3d_transform_add_rotation_y(yangle[i]+yangle2[i])
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_z(angle[i]+angle2[i])
}
if rotorder[i]=2
{
d3d_transform_add_rotation_y(-90)
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_y(yangle[i]+yangle2[i])
d3d_transform_add_rotation_z(angle[i]+angle2[i])
}
d3d_transform_add_translation(xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
d3d_transform_add_rotation_y(-hspeed*12+rotangle)
d3d_transform_add_rotation_z(hspeed*12+enemyangle)
d3d_transform_add_translation(x,y,z)
if type[i]=0 d3d_draw_block(-xsize[i]*size2*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*xcentered[i]*limitsize[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*zcentered[i]*limitsize[i],-1,1,1)
if type[i]=1 d3d_draw_ellipsoid(-xsize[i]*size2*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*limitsize[i]*xcentered[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*limitsize[i]*zcentered[i],-1,1,1,16)
if type[i]=2 d3d_draw_cone(-xsize[i]*size2*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*limitsize[i]*xcentered[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*limitsize[i]*zcentered[i],-1,1,1,1,8)
if type[i]=3 d3d_draw_cylinder(-xsize[i]*size2*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*xcentered[i]*limitsize[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*zcentered[i]*limitsize[i],-1,1,1,1,8)
d3d_transform_set_identity()
}
if mirroring[i]=0 or mirroring[i]=2
{
d3d_transform_set_identity()

if rotorder[i]=0
{
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_y(-yangle[i]-yangle2[i])
d3d_transform_add_rotation_z(-angle[i]-angle2[i])
}
if rotorder[i]=1
{
d3d_transform_add_rotation_y(-yangle[i]-yangle2[i])
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_z(-angle[i]-angle2[i])
}
if rotorder[i]=2
{
d3d_transform_add_rotation_y(90)
d3d_transform_add_rotation_x(xangle[i]+xangle2[i])
d3d_transform_add_rotation_y(-yangle[i]-yangle2[i])
d3d_transform_add_rotation_z(-angle[i]-angle2[i])
}

d3d_transform_add_translation(-xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7))
/*if connect[i]=-1 or connect[i]>parts-1 d3d_transform_add_translation(-xpos[i]*(8-size2*7),ypos[i]*(8-size2*7),zpos[i]*(8-size2*7)) else 
{
if connection[i]=0 
{


if connection[i]=0 {d3d_transform_add_translation(-xpos[connect[i]]+lengthdir_x(lengthdir_x(xsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]])*(8-size2*7),-ypos[connect[i]]+lengthdir_y(lengthdir_x(xsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]])*(8-size2*7),zpos[connect[i]]-lengthdir_y(xsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]])*(8-size2*7))}
if connection[i]=1 {d3d_transform_add_translation(-xpos[connect[i]]-lengthdir_x(lengthdir_x(ysize[connect[i]],-xangle[connect[i]]-xangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]]+90)*(8-size2*7),-ypos[connect[i]]-lengthdir_y(lengthdir_x(ysize[connect[i]],-xangle[connect[i]]-xangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]]-90)*(8-size2*7),zpos[connect[i]]-lengthdir_y(ysize[connect[i]],-xangle[connect[i]]-xangle2[connect[i]])*(8-size2*7))}
if connection[i]=2 {d3d_transform_add_translation(-xpos[connect[i]]+lengthdir_x(lengthdir_x(zsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]])*(8-size2*7),-ypos[connect[i]]+lengthdir_y(lengthdir_x(zsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]]),-angle[connect[i]]-angle2[connect[i]])*(8-size2*7),zpos[connect[i]]-lengthdir_y(zsize[connect[i]],-yangle[connect[i]]-yangle2[connect[i]])*(8-size2*7))}
}*/
//
d3d_transform_add_rotation_y(-hspeed*12+rotangle)
d3d_transform_add_rotation_z(hspeed*12+enemyangle)
d3d_transform_add_translation(x,y,z)
if type[i]=0 d3d_draw_block(-xsize[i]*size2*xcentered[i]*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*limitsize[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*zcentered[i]*limitsize[i],-1,1,1)
if type[i]=1 d3d_draw_ellipsoid(-xsize[i]*size2*xcentered[i]*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*limitsize[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*limitsize[i]*zcentered[i],-1,1,1,16)
if type[i]=2 d3d_draw_cone(-xsize[i]*size2*xcentered[i]*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2*limitsize[i],ysize[i]*size2*limitsize[i],zsize[i]*size2*limitsize[i]*zcentered[i],-1,1,1,1,8)
if type[i]=3 d3d_draw_cylinder(-xsize[i]*size2*xcentered[i]*limitsize[i],-ysize[i]*size2*ycentered[i]*limitsize[i],-zsize[i]*size2*limitsize[i],xsize[i]*size2,ysize[i]*size2*limitsize[i],zsize[i]*size2*zcentered[i]*limitsize[i],-1,1,1,1,8)

/*
if type[i]=0 d3d_draw_block(-xsize[i]*size2*xcentered[i],-ysize[i]*size2,-zsize[i]*size2*zcentered[i],xsize[i]*size2,ysize[i]*size2*ycentered[i],zsize[i]*size2,-1,1,1)
if type[i]=1 d3d_draw_ellipsoid(-xsize[i]*size2*xcentered[i],-ysize[i]*size2,-zsize[i]*size2*zcentered[i],xsize[i]*size2,ysize[i]*size2*ycentered[i],zsize[i]*size2,-1,1,1,16)
if type[i]=2 d3d_draw_cone(-xsize[i]*size2*xcentered[i],-ysize[i]*size2,-zsize[i]*size2*zcentered[i],xsize[i]*size2,ysize[i]*size2*ycentered[i],zsize[i]*size2,-1,1,1,1,8)
if type[i]=3 d3d_draw_cylinder(-xsize[i]*size2*xcentered[i],-ysize[i]*size2,-zsize[i]*size2*zcentered[i],xsize[i]*size2,ysize[i]*size2*ycentered[i],zsize[i]*size2,-1,1,1,1,8)
*/d3d_transform_set_identity()
}
}
i+=1
}
draw_set_alpha(1)
d3d_set_shading(1)
d3d_set_hidden(1)
d3d_set_hidden(0)
/*i=0
repeat (waypoints)
{
custom_draw_waypoint()
i+=1
}*/

d3d_set_hidden(0)
i=0 
d3d_set_lighting(0)
repeat (beams)
{
custom_draw_emitter()
i+=1
}

i=0
repeat (waypoints)
{
custom_draw_waypoint()
i+=1
}
d3d_set_lighting(0)
d3d_set_hidden(0)
if size<1 size+=0.01
d3d_set_shading(0)
d3d_set_lighting(1)
draw_set_blend_mode(bm_normal)
draw_set_alpha(0.75+random(0.25))
draw_set_color(c_white)
if energie<-10000
{
d3d_transform_set_identity()
d3d_transform_add_rotation_y(180)
d3d_transform_add_rotation_z(random(360))
d3d_transform_add_translation(x,y,z)
d3d_draw_ellipsoid(-6*size,-6*size,-6*size,6*size,6*size,6*size,-1,1,1,12)
d3d_transform_set_identity()
d3d_set_shading(1)
d3d_set_lighting(0)
draw_set_blend_mode(bm_add)
if global.ikaruga=0 draw_circle_color(x,y,7*size,c_red,c_black,0) else {if bori[0]=1 draw_circle_color(x,y,7*size,c_red,c_black,0) else draw_circle_color(x,y,7*size,c_blue,c_black,0)}
}
draw_set_blend_mode(bm_normal)
d3d_set_lighting(1)
d3d_set_hidden(1)
draw_set_alpha(1)
// --- end code ---
