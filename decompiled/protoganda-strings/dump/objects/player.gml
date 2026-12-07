// object player (index 6)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
z=100
size=1
reload=0
image_xscale=0.2
image_yscale=0.2
dive=0
//gameplay_light.level=1
shotscale=0
if atmosphere.time<=0 {atmosphere.time=40*60*3 global.my_score=0}
invincible=100
explode=0
pressz=0
change=0
if global.ikaruga=1 color=global.color else color=c_red
preload=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
atmosphere.restart=1
atmosphere.restart_reload=80
atmosphere.skipalpha=0 atmosphere.losealpha=1
if explode=1
{
gameplay.shake=2
sound_play(sound1)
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
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if preload>0 preload-=1
if invincible>0 invincible-=1
if reload>0 reload-=1
if reload=0 pressz=0
if dive=0 {if z<0 z+=2 if z>0 z-=5} else {if z>-20 z-=1 else dive=0}
size=1+(z*0.05)
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if hspeed>0 hspeed-=0.4 else {if hspeed<-0.4 hspeed+=0.4 else hspeed=0}
}

if !keyboard_check(vk_up) and !keyboard_check(vk_down)
{
if vspeed>0 vspeed-=0.4 else {if vspeed<-0.4 vspeed+=0.4 else vspeed=0}
}
if invincible>0 and global.ikaruga=0 exit
if global.ikaruga=0
{
if !keyboard_check(ord('X')) or reload>0 {if shotscale>0 shotscale-=0.05}
}
if global.ikaruga=0 exit
if change<0 change+=5 else change=0
close=instance_nearest(x,y,bullet)
if close<=0 exit
if point_distance(x,y,close.x,close.y)<8 and close.image_blend=color
{
atmosphere.time+=8
instance_create(close.x,close.y,miniexplosion)
with close instance_destroy()
if shotscale<0.5 shotscale+=0.02
}
// --- end code ---

// ===== EVENT: collision with rocket (type=4, subtype=19) =====
// --- code action ---
if invincible>0 exit
if z>=0 
{
instance_destroy()
gameplay.shake=2
sound_play(sound1)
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
if atmosphere.time-1600>0 {atmosphere.time-=1600 instance_create(160,175,player)} else atmosphere.time=0
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with laser (type=4, subtype=13) =====
// --- code action ---
if other.image_index>4 and other.image_index<13
{
if z>=0 
{
instance_destroy()
gameplay.shake=2
sound_play(sound1)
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
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
// --- code action ---
if invincible>0 exit
if color=other.image_blend and global.ikaruga=1
{
atmosphere.time+=8
with other instance_destroy()
if shotscale<0.5 shotscale+=0.02
exit
}
if z>=0 
{
instance_destroy()
gameplay.shake=2
sound_play(sound1)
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
if atmosphere.time-1600>0 {atmosphere.time-=1600 instance_create(160,175,player)} else atmosphere.time=0
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if keyboard_check(ord('X')) exit
if reload>0 exit
my_id=instance_create(x+lengthdir_x(6,80-hspeed*4),y+lengthdir_y(6,80-hspeed*4),pbullet)
my_id.direction=90-hspeed*4
my_id.speed=6
my_id.image_blend=color
my_id=instance_create(x+lengthdir_x(6,100-hspeed*4),y+lengthdir_y(6,100-hspeed*4),pbullet)
my_id.direction=90-hspeed*4
my_id.speed=6
my_id.image_blend=color
reload=3
sound_play(sound4)
pressz=1
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if vspeed<2.6 vspeed+=0.4
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if hspeed<2.6 hspeed+=0.4
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if vspeed>-2.6 vspeed-=0.4
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if hspeed>-2.6 hspeed-=0.4
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x<18 x=18
if y>200 y=200
if x>room_width-18 x=room_width-18
if y<54 y=54
d3d_set_shading(1)
d3d_set_lighting(0)
d3d_set_hidden(0)
if global.ikaruga=0
{
if keyboard_check(ord('X'))=1 or invincible>0 
{ 
if keyboard_check(ord('Z')) or invincible>0 {if shotscale<0.5 shotscale+=0.01 with normal_enemy target_missile() atmosphere.time-=1 if shotscale<0.15 shotscale=0.15 with bullet {if point_distance(x,y,player.x,player.y)<player.shotscale*100 {if round(random(3))=1draw_lightning(player.x,player.y) motion_add(point_direction(player.x,player.y,x,y),0.3)}}} else
{with enemy {if energie>0 draw_lightning(player.x,player.y)}} 
if shotscale<0.5 shotscale+=0.0025
}
}
d3d_set_hidden(1)

d3d_set_lighting(1)
d3d_set_hidden(1)
draw_set_alpha(1)

d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,900000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,900000,c_white)
d3d_light_enable(2,1)
draw_set_color(c_white)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-hspeed*10)
d3d_transform_add_rotation_z(-hspeed*4)
d3d_transform_add_translation(x,y,z)
d3d_draw_block(-3,-3,-1,3,3,1,-1,1,1)
d3d_draw_block(-8,-2,-0.1,8,2,0.1,-1,1,1)
d3d_draw_block(-2,-6,-0.1,2,4,0.1,-1,1,1)
d3d_draw_block(-1.5,-8,-0.1,1.5,5,0.1,-1,1,1)
d3d_transform_set_identity()

d3d_set_hidden(0)
d3d_set_shading(0)
draw_set_alpha(0.75+random(0.25))
draw_set_color(c_white)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(180)
d3d_transform_add_rotation_z(random(360))
d3d_transform_add_translation(x,y,z)
d3d_draw_ellipsoid(-2*size+lengthdir_y(2*size,change),-2*size+lengthdir_y(2*size,change),-2*size+lengthdir_y(2*size,change),2*size-lengthdir_y(2*size,change),2*size-lengthdir_y(2*size,change),2*size-lengthdir_y(2*size,change),-1,1,1,12)
d3d_transform_set_identity()
d3d_set_shading(1)
d3d_set_lighting(0)
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,3*size,color,c_black,0)
draw_set_blend_mode(bm_normal)
//atmosphere.flash=40+random(30)
/*
if keyboard_check(ord('X'))=1 
{ 
if !keyboard_check(ord('Z')) {with enemy draw_lightning(player.x,player.y)} else 
{if shotscale<0.5 shotscale+=0.01 with bullet {if point_distance(x,y,player.x,player.y)<player.shotscale*100 {if round(random(3))=1draw_lightning(player.x,player.y) motion_add(point_direction(player.x,player.y,x,y),0.3)}}} 
if shotscale<0.5 shotscale+=0.0025
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,shotscale*20+random(4),c_gray,c_black,0)
draw_set_blend_mode(bm_normal)
}*/
d3d_set_lighting(1)
d3d_set_hidden(1)
draw_set_alpha(1)

d3d_set_shading(1)
d3d_set_lighting(0)
if shotscale>0
{
draw_set_blend_mode(bm_add)
draw_circle_color(x,y,shotscale*20+random(4),c_dkgray,c_black,0)
draw_set_blend_mode(bm_normal)
}
d3d_set_lighting(0)
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if global.ikaruga=1 and change=0 {if color=c_red color=c_blue else color=c_red change=-90 global.color=color}
exit
if z=0 dive=1
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
atmosphere.time=0
// --- end code ---

// ===== EVENT: keypress P (type=9, subtype=80) =====
// --- code action ---
//if global.pausespr>0 sprite_delete(global.pausespr)
//global.surf=surface_create(view_wport[0],view_hport[0])
//surface_set_target(global.surf)
with all {if !object_index=atmosphere {if visible=1 event_perform(ev_draw,0)}}
file_delete("pausescreen.bmp")
screen_save("pausescreen.bmp")
if global.sprite>0 sprite_delete(global.sprite)
global.sprite=sprite_add(working_directory+"\pausescreen.bmp",0,0,0,0,1,view_wport[0]/2,view_hport[0]/2)
if global.sprite<0 show_message("asdasd")
with all persistent=0
room_set_view(pauseroom,0,1,0,0,view_wport[0],view_hport[0],0,0,view_wport[0],view_hport[0],0,0,0,0,-1)
room=pauseroom
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if global.ikaruga=0 exit
if shotscale<0.1 exit
sound_play(sound6)
my_id=instance_create(x,y,pgrowshot)
my_id.scale=shotscale
my_id.master=id
my_id.color=color
shotscale=0
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
//if global.pausespr>0 sprite_delete(global.pausespr)
//global.surf=surface_create(view_wport[0],view_hport[0])
//surface_set_target(global.surf)
with all {if !object_index=atmosphere {if visible=1 event_perform(ev_draw,0)}}
file_delete("pausescreen.bmp")
screen_save("pausescreen.bmp")
if global.sprite>0 sprite_delete(global.sprite)
global.sprite=sprite_add(working_directory+"\pausescreen.bmp",0,0,0,0,1,view_wport[0]/2,view_hport[0]/2)
if global.sprite<0 show_message("asdasd")
with all persistent=0
room_set_view(pauseroom,0,1,0,0,view_wport[0],view_hport[0],0,0,view_wport[0],view_hport[0],0,0,0,0,-1)
room=pauseroom
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if global.ikaruga=0 reload=10
// --- end code ---

// ===== EVENT: keyrelease X (type=10, subtype=88) =====
// --- code action ---
if invincible>0 or global.ikaruga=1 exit
if pressz>0 exit
if keyboard_check(ord('Z')) {exit}
if reload>0 exit
if shotscale<0.1 exit
sound_play(sound6)
my_id=instance_create(x,y,pgrowshot)
my_id.scale=shotscale
my_id.master=id
reload=10
// --- end code ---
