// object background_check (index 10)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=999999999 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
background_color=make_color_hsv((255/8)*5,10,245)
value=245
jbfmod_init(3,16)
jbfmod_load_song(1,'base3.xm')
jbfmod_play_song(1)
jbfmod_set_master_volume(255)
jbfmod_init_spectrum()
length_all=0
real_length=0
c_ltblue=make_color_rgb(187,255,255)
c_ltpurple=make_color_rgb(231,185,255)
c_dkblue=make_color_rgb(0,0,85)
number=0
repeat(64)
{
star_x[number]=random(400)
star_y[number]=random(200)
number+=1
}
my_time=1
global.time=0
global.type=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
time=(my_time*60)/(24*60)
if time>=0.5 game_time=time-0.5 if time<0.5 game_time=0.5-time
if game_time<0 game_time=-game_time
if game_time<=0.25 background_color=merge_color(c_ltblue,c_ltpurple,game_time*4) else background_color=merge_color(c_ltpurple,c_black,(game_time-0.25)*4) 
if !instance_exists(title) global.time+=1
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
sound_play(beer_spawn_snd)
time=(current_hour*60+current_minute)/(24*60)
if time>=0.5 game_time=time-0.5 if time<0.5 game_time=0.5-time
if game_time<0 game_time=-game_time
if game_time<=0.25 background_color=merge_color(c_ltblue,c_ltpurple,game_time*4) else background_color=merge_color(c_ltpurple,c_black,(game_time-0.25)*4)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
global.mixcolor=merge_color(c_white,background_color,game_time*1.2)
sun_height=165*game_time*1.85+40
color1=merge_color(background_color,c_white,0.1)
draw_rectangle_color(view_xview[0],view_yview[0],view_xview[0]+400,view_yview[0]+200,color1,color1,background_color,background_color,0)
if game_time>=0.25 hue=color_get_hue(merge_color(c_yellow,c_red,game_time*4-1)) else hue=color_get_hue(merge_color(c_white,c_yellow,game_time*2))
color=make_color_hsv(hue,255,255)
draw_set_color(color)
dir=270
length_all=0
band=0
if game_time>0.4 
{
number=0
repeat (random(32)) {draw_set_alpha(jbfmod_get_spectrum(number)*((game_time-0.4)*10)) draw_point_color(view_xview[0]+star_x[number],star_y[number],c_white) number+=1}
repeat (random(32)) {draw_set_alpha(jbfmod_get_spectrum(number-32)*((game_time-0.4)*10)) draw_point_color(view_xview[0]+star_x[number],star_y[number],c_white) number+=1}
draw_set_alpha(1)
}
draw_sprite_tiled_ext(cloud_sprite1,0,background_x[0],-1,1,1,global.mixcolor,1)
draw_sprite_tiled_ext(cloud_sprite2,0,background_x[1],-8,1,1,global.mixcolor,1)
draw_set_blend_mode(bm_add)
repeat(32)
{
length=jbfmod_get_spectrum(band)*320
if length>1 length_all+=length/320 else length_all+=0
draw_line_color(view_xview[0]+view_wview[0]-80,sun_height,view_xview[0]+view_wview[0]-80+lengthdir_x(12+length,dir),sun_height+lengthdir_y(12+length,dir),color,c_black)
band+=1
dir-=360/32
}
if length_all>0 length_all=length_all/32
if real_length<length_all real_length+=(length_all-real_length)/8 
if real_length>length_all real_length-=(real_length-length_all)/8 
draw_circle_color(view_xview[0]+view_wview[0]-80,sun_height,12,color,c_black,0)
if sun_height<=142
{
draw_set_alpha(1)
draw_set_blend_mode(bm_normal)
draw_sprite_tiled_ext(city_sprite,0,background_x[2],0,1,1,global.mixcolor,1)
draw_set_blend_mode(bm_add)
}
size=0.005*((0.75-game_time)*2)
repeat(8)
{
draw_set_alpha(0.025+(0.025*game_time))
draw_circle(view_xview[0]+view_wview[0]-80,sun_height,12+(real_length*(size*45000))/0.75,0)
size+=0.005*((0.75-game_time)*2)
}
draw_set_alpha(1)
draw_set_blend_mode(bm_normal)
if sun_height>142 draw_sprite_tiled_ext(city_sprite,0,background_x[2],0,1,1,global.mixcolor,1)

if (!instance_exists(title)) and (!instance_exists(GameOver))
{
draw_set_halign(fa_center)
minutes=floor(global.time*(1/45)*(1/60))
seconds=floor((global.time-minutes*(60*45))*(1/45))
if minutes<10 minutes="0"+string(minutes) else minutes=string(minutes)
if seconds<10 seconds="0"+string(seconds) else seconds=string(seconds)
draw_set_color(c_dkgray)
draw_text(view_xview[0]+200-1,16,minutes+":"+seconds)
draw_text(view_xview[0]+200+1,16,minutes+":"+seconds)
draw_text(view_xview[0]+200,16-1,minutes+":"+seconds)
draw_text(view_xview[0]+200,16+1,minutes+":"+seconds)
draw_set_color(c_white)
draw_text(view_xview[0]+200,16,minutes+":"+seconds)
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
global.type=!global.type
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if (!instance_exists(GameOver)) and (!instance_exists(title))
{
draw_set_alpha(1/300)
draw_set_color(c_black)
repeat (300)
{
draw_rectangle(0,0,400,200,0)
screen_refresh()
sleep(3)
}
global.time=0
draw_set_alpha(1)
room=level1
}
// --- end code ---
