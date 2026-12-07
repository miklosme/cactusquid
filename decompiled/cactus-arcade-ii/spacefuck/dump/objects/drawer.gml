// object drawer (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_surf=surface_create(640,480)
surface_set_target(my_surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
// --- end code ---

// ===== EVENT: end_step (type=3, subtype=2) =====
// --- code action ---
if instance_exists(objSpaceMan) my_object=objSpaceMan else {if instance_exists(objPlayer) my_object=objPlayer else my_object=objVehicle}
if instance_exists(my_object)
{
view_xview[0]=my_object.x-320
view_yview[0]=my_object.y-240
if view_xview[0]<0 view_xview[0]=0
if view_yview[0]<0 view_yview[0]=0
if view_xview[0]+view_wview[0]>room_width view_xview[0]=room_width-640
if view_yview[0]+view_hview[0]>room_height view_yview[0]=room_height-480
view_xview[0]=round(view_xview[0]*0.125)*8
view_yview[0]=round(view_yview[0]*0.5)*2
}
// --- end code ---

// ===== EVENT: begin_step (type=3, subtype=1) =====
// --- code action ---
if global.surfon=1
{
surface_set_target(my_surf)
draw_clear_alpha(c_black,0)
with all
{
if x+sprite_width*image_xscale>view_xview[0] and x-sprite_width*image_xscale<view_xview[0]+view_wview[0] and y+sprite_height*image_yscale>view_yview[0] and y<view_yview[0]+view_hview[0] and sprite_index>=0 draw_outline_ext()
}
color=global.color2
global.color2=c_black
with all
{
if x+sprite_width*image_xscale>view_xview[0] and x-sprite_width*image_xscale<view_xview[0]+view_wview[0] and y+sprite_height*image_yscale>view_yview[0] and y<view_yview[0]+view_hview[0] and sprite_index>=0  draw_my_sprite_ext()
}
global.color2=color
surface_reset_target()
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.colors=1
{
global.color1=make_color_hsv(floor(random(10))*25.5,50+floor(random(4))*25,125)
global.color2=make_color_hsv(floor(random(10))*25.5,50+floor(random(4))*25,200)
if round(random(1)) {color1=global.color1 global.color1=global.color2 global.color2=color1}
background_color=global.color2
}
if global.colors=0
{
if global.surfon=1
{
global.color1=c_white
global.color2=c_black
background_color=c_black
}
else
{
global.color1=c_black
global.color2=c_white
background_color=c_white
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//draw_rectangle_color(0,0,640,480,c_white,c_white,c_silver,c_silver,0)
if global.surfon=0
{
with all
{
if x+sprite_width*image_xscale>view_xview[0] and x-sprite_width*image_xscale<view_xview[0]+view_wview[0] and y+sprite_height*image_yscale>view_yview[0] and y<view_yview[0]+view_hview[0] and sprite_index>=0 draw_outline()
}
with all
{
if x+sprite_width*image_xscale>view_xview[0] and x-sprite_width*image_xscale<view_xview[0]+view_wview[0] and y+sprite_height*image_yscale>view_yview[0] and y<view_yview[0]+view_hview[0] and sprite_index>=0  draw_my_sprite()
}
draw_background(global.my_background,view_xview[0],view_yview[0])
}
else
{
draw_set_blend_mode(bm_add)
draw_surface_ext(my_surf,view_xview[0],view_yview[0]-random(1.5),1,1,0,make_color_hsv(0,0,255-random(100)),1)
draw_surface_ext(my_surf,view_xview[0],view_yview[0]+random(1.5),1,1,0,make_color_hsv(0,0,255-random(100)),1)
draw_surface_ext(my_surf,view_xview[0]-random(1.5),view_yview[0],1,1,0,make_color_hsv(0,0,255-random(100)),1)
draw_surface_ext(my_surf,view_xview[0]+random(1.5),view_yview[0],1,1,0,make_color_hsv(0,0,255-random(100)),1)
draw_surface_ext(my_surf,view_xview[0],view_yview[0],1,1,0,make_color_hsv(0,0,255-random(55)),1)
draw_set_blend_mode(bm_normal)
draw_background_ext(global.my_background,view_xview[0],view_yview[0],1,1,0,c_white,0.5-random(0.1))
draw_background_ext(background0,view_xview[0],view_yview[0],1,1,0,c_white,1)
}
// --- end code ---

// ===== EVENT: keypress F3 (type=9, subtype=114) =====
// --- code action ---
if global.surfon=1 global.surfon=0 else global.surfon=1
if global.colors=0
{
if global.surfon=1
{
global.color1=c_white
global.color2=c_black
background_color=c_black
}
else
{
global.color1=c_black
global.color2=c_white
background_color=c_white
}
}
// --- end code ---

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
// --- code action ---
if global.colors=1 global.colors=0 else global.colors=1
if global.colors=0
{
if global.surfon=1
{
global.color1=c_white
global.color2=c_black
background_color=c_black
}
else
{
global.color1=c_black
global.color2=c_white
background_color=c_white
}
}
if global.colors=1
{
global.color1=make_color_hsv(floor(random(10))*25.5,50+floor(random(4))*25,125)
global.color2=make_color_hsv(floor(random(10))*25.5,50+floor(random(4))*25,200)
if round(random(1)) {color1=global.color1 global.color1=global.color2 global.color2=color1}
background_color=global.color2
}
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if global.my_background=background2 global.my_background=background0 else global.my_background=background2
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
vol=255
draw_set_color(c_black)
random_set_seed(1)
repeat (200)
{
jbfmod_set_master_volume(vol)
vol-=1.275
repeat (16)
{
if global.my_background=background2 my_y=floor(random(480)*0.5)*2+1 else my_y=floor(random(480))
//draw_line(view_xview[0],view_yview[0]+my_y,view_xview[0]+640,view_yview[0]+my_y)
draw_line(0,my_y,640,my_y)
}
sleep(7)
screen_refresh()
}
draw_rectangle(0,0,640,480,0)
screen_refresh()
jbfmod_stop_song(1)
jbfmod_close()
sleep(1500)
game_end()
// --- end code ---
