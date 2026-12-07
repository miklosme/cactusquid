// object infected (index 21)
// sprite: smallcircle
// mask: smallcircle
// parent: talker
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text[0]=""
text[1]="WHERE IS ME!?#I DID GET AWAY?"
text[2]="MY HEAD! MY HEAD!#IT HURTS INSIDE!!."
text[3]="SOMEONE IT'S IN HERE!#MY BRAIN IT'S SWOLLEN!"
text[4]="GET IT OUT!#GET OUT MY HEAD!"
text[5]="PLEASE, HELP ME!#IT HURTS SO MUCH!!"
text[6]="I DON'T WANT TO DIE!#I DON'T..."
text[7]="MAMA, PLEASE...#AARRGHH!!!"
my_dir=0
headdir=0
sprite_index=screen_spr
image_speed=0.5
my_text=0
draw_x=0
draw_y=0
draw_z=0
pulse=0
pulse_dir=0

over=0
reload=30
gun=1

texts=7
z1=0
z2=13
start=0
gundir=90
reload=0
shots=12
// --- end code ---

// ===== EVENT: alarm[3] (type=2, subtype=3) =====
// --- code action ---
sprite_index=broken_screen
sound_play(screenbreak)
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
if my_text<texts 
{
if my_text=0 
{
sound_play(speech2)
sprite_index=facetalk4
}
my_text+=1 
alarm[2]=105
} 
else 
{
my_text=0
sprite_index=screen_spr 
over=1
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
if my_text>2 or over=1
{
if shots=0 exit
if pulse<0.5 pulse+=0.001
pulse_dir+=32*pulse
}
if over=1 and shots>0
{
if reload>0 reload-=1
else
{
reload=2+shots
shots-=1
instance_create(x,y,launchball)
}
}
if shots=0 and !instance_exists(legball)
{
with door on=1
with pillar2 sprite_index=poweronline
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
turn_towards(point_direction(x,y,player.x,player.y),8)
}
draw_x+=0.01-random(0.02)
draw_y+=0.01-random(0.02)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
if shots>0 headdir+=2
draw_set_color(c_gray)
d3d_set_lighting(1)
d3d_light_define_point(1,x-16,y-16,16,10+random(shots*3),c_white)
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
scale=lengthdir_x(pulse,pulse_dir)
d3d_draw_block(-(2.5+scale),-(2.5+scale),9,(2.5+scale),(2.5+scale),13+scale*2,-1,1,1)
d3d_set_lighting(0)
d3d_set_fog(0,0,0,0)
if sprite_index=broken_screen draw_set_color(make_color_hsv(random(255),random(50),random(55))) else draw_set_color(make_color_hsv(random(255),random(50),200+random(55))) 
d3d_draw_wall(-(2+scale),-(2.6+scale),12.5+scale*2,(2+scale),-(2.6+scale),9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-(2+scale),(2.6+scale),12.5+scale*2,(2+scale),(2.6+scale),9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall((2.6+scale),-(2+scale),12.5+scale*2,(2.6+scale),(2+scale),9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-(2.6+scale),-(2+scale),12.5+scale*2,-(2.6+scale),(2+scale),9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
d3d_set_fog(1,background_color,0,player.dist)
// --- end code ---
