// object relocation (index 27)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.start=0
draw_x=0
draw_y=0
draw_z=0
sound_play(whitenoise)
alarm[0]=30
alarm[1]=300
dist=60
d3d_start()
my_dir=0
targetspeed=-2+random(4)
dirspeed=targetspeed
fogdist=0
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
sound_stop(wind2) room_goto_next()
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
global.start=1
sound_loop(wind2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
my_dir+=dirspeed
if round(random(30))=2 targetspeed=-2+random(4)
if dirspeed<targetspeed-0.05 dirspeed+=0.05
if dirspeed>targetspeed+0.05 dirspeed-=0.05
draw_x+=0.01-random(0.02)
draw_y+=0.01-random(0.02)
draw_z+=0.01-random(0.02)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
if round(random(20))=1 draw_z=0
d3d_set_fog(1,background_color,0,fogdist)
draw_set_color(c_white)
d3d_set_projection(draw_x,draw_y,draw_z,100,0,0,0,0,1)
if dist>0 dist-=20 else dist+=180
if dist=40 sound_play(thump)
i=0
repeat (16) 
{
length=((dist*0.005)+i)*5
add_y=lengthdir_y(length,my_dir)
add_z=lengthdir_x(length,my_dir)
draw_set_alpha(0.5+random(0.1))
d3d_draw_wall(dist+i*200,-12+add_y,-12+add_z,dist+i*200,12+add_y,12+add_z,sprite_get_texture(frame,0),1,1)
i+=1
}
draw_set_alpha(1)


d3d_set_fog(0,0,0,0)
d3d_set_projection_ortho(0,0,320,240,0)

//x=player.x 
//y=player.y
if global.start=0 draw_sprite_ext(static,image_index*1.8,0,0,5,5,0,c_white,1)

draw_sprite(sprHUD,0,0,0)
draw_set_blend_mode(bm_add)
draw_circle_color(160,120,240+random(40),make_color_hsv(0,0,50),c_black,0)
draw_set_blend_mode(bm_subtract)
draw_circle_color(160,120,240+random(40),c_black,make_color_hsv(0,0,50),0)
draw_set_blend_mode(bm_normal)
repeat (1+random(2)) draw_sprite_ext(sprDust,random(8),random(320),random(240),0.2+random(0.3),0.2+random(0.3),random(360),c_white,0.2+random(0.5)*random(1))
if global.start=0 exit
if alarm[1]>20 {if fogdist<800 fogdist+=20} else {fogdist=alarm[1]*40}
draw_set_font(font0)
draw_set_halign(fa_center)
texture_set_interpolation(1)
draw_text_transformed(160+draw_x*5,200+draw_y*5,my_text,1,1,draw_x*5)
texture_set_interpolation(0)
// --- end code ---
