// object deaddroid (index 36)
// sprite: smallcircle
// mask: smallcircle
// parent: heightchanger
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
headdir=random(360)
sprite_index=black_screen
image_speed=0.5
reload=30
gun=1

z1=0
z2=13
on=2
image_angle=random(360)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on=2 
{
on=1
sprite_index=screen_spr
sound_play(endspeech)
alarm[0]=30
exit
}
if on=1
{
on=0
sprite_index=broken_screen
sound_play(screenbreak)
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
if alarm[0]<=0 alarm[0]=4
}
draw_set_color(c_gray)
d3d_set_lighting(1)
d3d_light_define_point(1,x-16,y-16,16,50,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(image_angle)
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
if sprite_index=broken_screen draw_set_color(make_color_hsv(random(255),random(50),random(55))) else draw_set_color(make_color_hsv(random(255),random(50),200+random(55)))
d3d_draw_wall(-1.5,-2.1,12.5,1.5,-2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-1.5,2.1,12.5,1.5,2.1,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(2.1,-1.5,12.5,2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_draw_wall(-2.1,-1.5,12.5,-2.1,1.5,9.5,sprite_get_texture(sprite_index,image_index),1,1)
d3d_transform_set_identity()
d3d_set_fog(1,background_color,0,player.dist)
d3d_set_lighting(0)
// --- end code ---
