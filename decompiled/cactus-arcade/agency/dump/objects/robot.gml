// object robot (index 5)
// sprite: smallcircle
// mask: smallcircle
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
headdir=0
sprite_index=screen_spr
image_speed=0.5
d3d_start()
dir=random(360)
dist=8+random(200)
targetdist=dist
dirspeed=0
z=-20+random(60)
targetz=z
movespeed=1
d3d_set_fog(1,c_black,0,0)
fogdist=0
d3d_set_lighting(0)
alarm[0]=100
my_text=0
draw_x=0
draw_y=0
draw_z=0
global.start=0
sound_play(whitenoise)
alarm[1]=30
alarm[2]=100
over=0
reload=30
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
if my_text<texts {my_text+=1 alarm[2]=105} else 
{
my_text=0
sprite_index=screen_spr 
over=1
dir=random(360)
dist=6+random(60)
targetdist=dist
dirspeed=-4+random(8)
z=-20+random(60)
targetz=z
movespeed=1
if room=credits_talk sound_stop(lastspeech) else sound_stop(speech)
sound_play(endspeech)
}
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
global.start=1
sound_loop(wind)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if over=0
{
if sprite_index=screen_spr {if room=credits_talk sound_play(lastspeech) else sound_play(speech)}
sprite_index=facetalk
dir=random(360)
dist=6+random(60)
targetdist=6+random(60)
dirspeed=-4+random(8)
z=-20+random(60)
targetz=-20+random(60)
movespeed=random(4)
alarm[0]=60
}
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(wind)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
headdir+=2
dir+=dirspeed
if dist>targetdist+movespeed dist-=movespeed
if dist<targetdist-movespeed dist+=movespeed
if z<targetz-movespeed z+=movespeed*0.25
if z>targetz+movespeed z-=movespeed*0.25
draw_x+=0.01-random(0.02)
draw_y+=0.01-random(0.02)
draw_z+=0.01-random(0.02)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
if round(random(20))=1 draw_z=0
d3d_set_fog(1,c_black,0,fogdist)
d3d_set_projection(x+draw_x+lengthdir_x(dist,dir),y+draw_y+lengthdir_y(dist,dir),z+draw_z,x,y,11,0,0,1)
draw_set_color(c_gray)
d3d_set_lighting(1)
d3d_light_define_point(1,x-16,y-16,16,100000*(fogdist*(1/400)),c_white)
d3d_light_enable(1,1)
d3d_light_enable(2,0)
d3d_light_enable(3,0)
d3d_transform_add_rotation_z(my_dir)
d3d_transform_add_translation(x,y,0)
d3d_draw_block(-1,-0.5,0,-0.5,0.5,4,-1,1,1)
d3d_draw_block(0.5,-0.5,0,1,0.5,4,-1,1,1)
d3d_draw_block(-1,-1,0,-0.5,0.5,0.5,-1,1,1)
d3d_draw_block(0.5,-1,0,1,0.5,0.5,-1,1,1)
d3d_draw_block(-1.2,-0.7,4,1.2,0.7,8,-1,1,1)
d3d_draw_block(-0.2,-0.2,8,0.2,0.2,9,-1,1,1)
draw_set_color(c_white)
d3d_draw_block(-2,-2,-200,2,2,0,-1,1,1)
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
d3d_set_lighting(0)

d3d_set_fog(0,0,0,0)
d3d_set_projection_ortho(0,0,320,240,0)
draw_set_color(c_white)
//x=player.x 
//y=player.y
if global.start=0 draw_sprite_ext(static,image_index*1.8,0,0,5,5,0,c_white,1) else {if over=0 {if fogdist<400 fogdist+=5} else {if reload>0 {reload-=1} else {if fogdist>0 fogdist-=10 else room_goto_next()}}}
draw_sprite(sprHUD,0,0,0)
draw_set_blend_mode(bm_add)
draw_circle_color(160,120,240+random(40),make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(160,120,240+random(40),c_black,make_color_hsv(0,0,50),0)
draw_set_blend_mode(bm_normal)
draw_set_font(font0)
draw_set_halign(fa_center)
texture_set_interpolation(1)
draw_text_transformed(160+draw_x*5,200+draw_y*5,text[my_text],1,1,draw_x*5)
texture_set_interpolation(0)
repeat (1+random(2)) draw_sprite_ext(sprDust,random(8),random(320),random(240),0.2+random(0.3),0.2+random(0.3),random(360),c_white,0.2+random(0.5)*random(1))
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---

// --- end code ---
