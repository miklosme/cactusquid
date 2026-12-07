// object atmosphere (index 1)
// sprite: -1
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.start=0
sprite_index=static
alarm[0]=30
image_speed=0.9
sound_play(whitenoise)
reload=105
dead=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
global.start=1
sound_loop(breathing)
sound_loop(wind)
if room=credits_level sound_play(endsong)
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(breathing)
sound_stop(wind)
if room=credits_level sound_stop(endsong)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(0,0,0,0)
if global.start=1
{
with player
{
if gundir>-45
{
d3d_set_lighting(1)
d3d_light_define_point(1,x,y,z+16,10000,c_white)
d3d_light_define_point(2,x-16,y-16,z+16,10000,c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,1)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(-(zdir-gundir)+reload*0.4)
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x,y,z+8)
draw_set_color(c_dkgray)
d3d_draw_block(3-reload*0.01,0.4,-0.4,4-reload*0.01,0.6,-0.2,-1,1,1)
d3d_draw_block(3-reload*0.01,0.475,-0.55,3.3-reload*0.01,0.525,-0.4,-1,1,1)
d3d_draw_block(3-reload*0.01,0.475,-0.2,4-reload*0.01,0.525,-0.15,-1,1,1)
d3d_draw_block(2.4-reload*0.01,0.425,-0.5,2.5-reload*0.01,0.575,-0.2,-1,1,1)
draw_set_color(c_gray)
d3d_draw_block(2.5-reload*0.01,0.45,-0.35,6-reload*0.01,0.55,-0.25,-1,1,1)

d3d_set_hidden(0)
d3d_set_lighting(0)
d3d_light_enable(1,0)
d3d_light_enable(2,0)
draw_set_color(merge_color(c_white,c_yellow,random(1)))
if reload>3 d3d_draw_ellipsoid(6.5-(reload-3)*0.1-reload*0.01,0.5-(reload-3)*0.1,-0.35-(reload-3)*0.1,6.5+(reload-3)*0.1-reload*0.01,0.5+(reload-3)*0.1,-0.35+(reload-3)*0.1,-1,1,1,8)
draw_set_color(c_white)
d3d_draw_wall(400,-9.5,-10.3,400,10.5,9.7,sprite_get_texture(aim,0),1,1)
d3d_set_hidden(1)
d3d_transform_set_identity()
}
}
}
d3d_set_projection_ortho(0,0,320,240,0)
draw_set_color(c_white)
//x=player.x 
//y=player.y
if global.start=0 draw_sprite_ext(sprite_index,image_index,0,0,5,5,0,c_white,1)
if dead=1 {draw_sprite(deadHUD,image_index,0,0) if reload>0 reload-=1 else room_restart() exit} draw_sprite(sprHUD,0,0,0)
draw_set_blend_mode(bm_add)
draw_circle_color(160,120,240+random(40),make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(160,120,240+random(40),c_black,make_color_hsv(0,0,50),0)
draw_set_blend_mode(bm_normal)
repeat (1+random(2)) draw_sprite_ext(sprDust,random(8),random(320),random(240),0.2+random(0.3),0.2+random(0.3),random(360),c_white,0.2+random(0.5)*random(1))
if global.start=0 exit
with talker
{
if over=0
{
texture_set_interpolation(1)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(160+draw_x*5,200+draw_y*5,text[my_text],1,1,draw_x*5)
texture_set_interpolation(0)
}
}
with player
{
texture_set_interpolation(1)
draw_set_font(font4)
draw_set_halign(fa_left)
if letter<string_length(message[my_message]) letter+=1
draw_set_alpha(0.4+random(0.1))
draw_text_transformed(16+draw_x*5,12+draw_y*5,string_copy(message[my_message],1,letter),1,1,draw_x*5)
texture_set_interpolation(0)
draw_set_alpha(1)
}
// --- end code ---
