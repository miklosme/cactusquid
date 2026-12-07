// object bodyguard (index 41)
// sprite: smallcircle
// mask: smallcircle
// parent: talker
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text[0]=""
text[1]="THE PRESIDENT IS#EXPECTING YOU!"
text[2]="YOU WILL BE GIVE#HIM OUR REPORTS!"
text[3]="DON'T PUSH THE#BUTTONS!!"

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
start=0
texts=3
z1=0
z2=13
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
if my_text<texts 
{
if my_text=0 
{
if texts=1 sound_play(speech2) else sound_play(speech)
sprite_index=facetalk6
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
sound_stop(speech2)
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
sound_stop(speech2)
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
d3d_light_define_point(1,x-16,y-16,16,25+random(100),c_white)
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
draw_set_color(make_color_hsv(random(255),random(50),200+random(55)))
d3d_draw_wall(-1.5,-2.1,12.5,1.5,-2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-1.5,2.1,12.5,1.5,2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(2.1,-1.5,12.5,2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-2.1,-1.5,12.5,-2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
d3d_set_fog(1,background_color,0,player.dist)
d3d_set_lighting(0)
// --- end code ---
