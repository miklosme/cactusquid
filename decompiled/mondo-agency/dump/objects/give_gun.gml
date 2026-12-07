// object give_gun (index 17)
// sprite: smallcircle
// mask: smallcircle
// parent: talker
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text[0]=""
text[1]="WHY HELLO?! YOU MUST BE AGENT!"
text[2]="WE HAVE ORDERED TO GIVE YOU#GUYS THE SHOOTERS, PLEASE."
text[3]="NATIVES ARE TROUBLES,#YOU MUST KNOW!"
text[4]="SHOOTERS ARE GREAT#UTILITY FOR SITUATIONS!"
text[5]="I USE THEM EVERY DAY,#EVEN WHEN I'M ALONE!"
text[6]="UNDERSTAND?#JUST TAKE IT!"
text[7]="RIGHT MOUSE TO AIM#LEFT ONES TO FIRE!"

my_dir=0
headdir=0
sprite_index=screen_spr
image_speed=0.5
my_text=0
draw_x=0
draw_y=0
draw_z=0

over=0
reload=30
gun=1

texts=7
z1=0
z2=13
start=0
gundir=90
global.gun=-1
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
if my_text<texts 
{
if my_text=0 
{
sound_play(speech)
sprite_index=facetalk2
}
my_text+=1 
alarm[2]=105
} 
else 
{
my_text=0
sprite_index=screen_spr 
over=1
sound_stop(speech)
sound_play(endspeech)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if player.z>z2-2.5 or player.z<z1-10 solid=0 else
{
if !place_meeting(x,y,player) solid=1 else {if player.z<z1 player.zspeed=0 else player.z=z2}
}
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(speech)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if point_distance(x,y,player.x,player.y)<20
{
if start=0 {alarm[2]=2 start=1}
turn_towards(point_direction(x,y,player.x,player.y),4)
}
draw_x+=0.01-random(0.02)
draw_y+=0.01-random(0.02)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
headdir+=2
draw_set_color(c_gray)
d3d_set_lighting(1)
d3d_light_define_point(1,x-16,y-16,16,100000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction-90)
d3d_transform_add_translation(x,y,0)
d3d_draw_block(-1,-0.5,0,-0.5,0.5,4,-1,1,1)
d3d_draw_block(0.5,-0.5,0,1,0.5,4,-1,1,1)
d3d_draw_block(-1,-1,0,-0.5,0.5,0.5,-1,1,1)
d3d_draw_block(0.5,-1,0,1,0.5,0.5,-1,1,1)
d3d_draw_block(-1.2,-0.7,4,1.2,0.7,8,-1,1,1)
d3d_draw_block(-0.2,-0.2,8,0.2,0.2,9,-1,1,1)
draw_set_color(c_gray)
d3d_transform_set_rotation_z(headdir)
d3d_transform_add_translation(x,y,0)
d3d_draw_block(-2,-2,9,2,2,13,-1,1,1)
d3d_set_lighting(0)
d3d_set_fog(0,0,0,0)
draw_set_color(make_color_hsv(0,0,235+random(20)))
d3d_draw_wall(-1.5,-2.1,12.5,1.5,-2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-1.5,2.1,12.5,1.5,2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(2.1,-1.5,12.5,2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-2.1,-1.5,12.5,-2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
d3d_set_fog(1,background_color,0,player.dist)
d3d_set_lighting(1)

if my_text>5 {if gundir>0 gundir-=5}
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-gundir)
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x+lengthdir_x(1,direction-90),y+lengthdir_y(1,direction-90),z1+7.5)
if gun=1
{
draw_set_color(c_dkgray)
d3d_draw_block(3-reload*0.01,0.4,-0.4,4-reload*0.01,0.6,-0.2,-1,1,1)
d3d_draw_block(3-reload*0.01,0.475,-0.55,3.3-reload*0.01,0.525,-0.4,-1,1,1)
d3d_draw_block(3-reload*0.01,0.475,-0.2,4-reload*0.01,0.525,-0.15,-1,1,1)
d3d_draw_block(2.4-reload*0.01,0.425,-0.5,2.5-reload*0.01,0.575,-0.2,-1,1,1)
}
draw_set_color(c_gray)
d3d_draw_block(0,0.15,-0.65,1.1,0.6,0.2,-1,1,1)
if gun=1
{
d3d_draw_block(2.5-reload*0.01,0.45,-0.35,6-reload*0.01,0.55,-0.25,-1,1,1)
}
d3d_transform_set_identity()
if point_distance(x,y,player.x,player.y)<20 and over=1 and gun=1 and player.z<2 {sound_play(endspeech) gun=0 global.gun=1}
d3d_set_lighting(0)
// --- end code ---
