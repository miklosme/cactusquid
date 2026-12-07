// object objSurfacer (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_automatic_draw(false);
b=surface_create(room_width,room_height);
surface_set_target(b)
draw_clear_alpha(c_black,0)
surface_reset_target()
global.surfson=1
distance=0
frames=10
global.hitx=0
global.hity=0
surf=surface_create(room_width,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
bgm_Init()
song[0]=bgm_LoadMod("close_e.mod")
song[1]=bgm_LoadMod("jasnego.mod")
song[2]=bgm_LoadMod("brittisk.mod")
ending=bgm_LoadMod("a_minute.mod")
current=0
bgm_Play(song[0])
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if bgm_IsPlaying(song[current])=0 {
if current<2 current+=1 else current=0
bgm_Play(song[current])
}
if global.surfson=1
{
surface_set_target(b);
screen_redraw();
if(distance>0)
{
draw_radial_blur(distance,global.hitx,global.hity,frames);
}
surface_reset_target();
}


if global.surfson=1
{
draw_surface_ext(b,0,0,1,1,0,c_white,1)
if(distance>0)
draw_radial_blur(distance,global.hitx,global.hity,frames);
surface_set_target(surf)
draw_clear_alpha(c_black,0)
draw_set_color(c_ltgray)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_blend_mode(bm_subtract)
with objLight {
draw_sprite_ext(sprLight,0,x,y,1,1,0,merge_color(c_white,c_ltgray,random(1)),1)
}
with searcher {
draw_sprite_ext(sprLight,0,x,y,1,1,0,merge_color(c_white,c_ltgray,random(1)),1)
}
with explosion {
if image_index>0 draw_sprite_ext(sprLight,0,x,y,1,1,0,merge_color(c_black,c_white,1-(image_index*(1/18))),1)
}
with miniexplosion {
if image_index>0 draw_sprite_ext(sprLight,0,x,y,1,1,0,merge_color(c_black,c_white,1-(image_index*(1/18))),1)
}
surface_reset_target()
draw_surface(surf,view_xview[0],view_yview[0])
draw_set_blend_mode(bm_normal)
//d3d_transform_set_identity();
screen_refresh();
}
if distance>0 
{
distance-=2
view_wview[0]=640-random(distance)
view_xview[0]=(640-view_wview[0])*0.5
view_hview[0]=480-random(distance)
view_yview[0]=(480-view_hview[0])*0.5
view_angle[0]=random(distance*0.1)
draw_set_blend_mode(bm_subtract)
draw_circle_color(global.hitx,global.hity,800,c_black,make_color_hsv(0,0,distance),0)
draw_set_blend_mode(bm_normal)
}
else distance=0
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
set_automatic_draw(false);
if !surface_exists(b) surface_create(room_width,room_height);
if !surface_exists(surf) {
surf=surface_create(room_width,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
}
// --- end code ---

// ===== EVENT: keypress F8 (type=9, subtype=119) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=room9 bgm_FadeVol(objSurfacer.ending,0,1000) else bgm_FadeVol(objSurfacer.song[objSurfacer.current],0,1000)
sleep(1000)
bgm_Stop()
bgm_Close()
draw_set_alpha(0.05)
draw_set_color(c_black)
repeat (50)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(20)
}
draw_set_alpha(1)
game_end()
// --- end code ---
