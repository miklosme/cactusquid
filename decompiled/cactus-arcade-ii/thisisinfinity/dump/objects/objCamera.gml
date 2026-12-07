// object objCamera (index 0)
// sprite: sprTexture1
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_automatic_draw(false)
draw_set_color(c_white)
surf=surface_create(800,360)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
d3d_set_culling(0)
d3d_set_fog(true,c_black,0,500)
d3d_set_lighting(0)
zdir=0
dir=0
image_speed=0.15
rotation=0
zoom=0
addict=0
draw_set_font(font0)
fade=0
endlevel=0
display_mouse_set(320,320)
wait=150
if room=rmLevel2 sprite_index=sprTexture6
if room=rmLevel3 rotation=0
if room=rmLevel4 rotation=0
over=0
z=0
zspeed=0
myx=0
myy=0
myrot=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !surface_exists(surf) {
i=0
while !surface_exists(surf) and i<100 {
surf=surface_create(800,360)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
i+=1
}
}
if z>1530 over=1
z+=zspeed
if z<0 {z=0 zspeed=0}
if !place_meeting(x+2,y,objLadder)
{
if !place_meeting(x-2,y,objLadder) {
if z>0 {
zspeed-=0.05
} else zspeed=0
}
}
if room=rmLevel1 {
global.test=1 
with objPickUp {
if on=1 global.test=0
}
if global.test=1 {
if wait>0 wait-=1 else {if endlevel=0 {global.myroom=rmForest endlevel=1 global.level+=1}}
}
}
if room=rmLevel4 {
if !instance_exists(objCone) {if endlevel=0 {global.myroom=rmForest endlevel=1 global.level+=1}}
}
surface_set_target(surf)
screen_redraw()
surface_reset_target()
draw_set_blend_mode(bm_normal)
d3d_set_projection_ortho(0,0,800,360,0)
draw_set_alpha(0.01)
draw_set_color(c_black)
draw_rectangle(0,0,800,360,0)
draw_set_color(c_white)

draw_set_alpha(1)
repeat (4) {
if round(random(1)) draw_set_blend_mode(bm_add) else draw_set_blend_mode(bm_subtract)
draw_surface_ext(surf,-2+random(4),-2+random(4),1,1,0,make_color_hsv(random(255),random(255),255-random(100)),random(1))
screen_refresh()
}
draw_set_blend_mode(bm_add)
draw_surface_ext(surf,-2+random(4),-2+random(4),1,1,0,make_color_hsv(random(255),random(255),255-random(100)),random(1))
/*if addict=1 {
draw_set_blend_mode(bm_add)
draw_set_color(make_color_hsv(random(255),random(255),random(255)))
if round(random(1)) draw_text_transformed(random(room_width),random(room_height),get_message(),0.5+random(1),0.5+random(1),-10+random(20))
draw_set_blend_mode(bm_normal)
}*/

draw_set_blend_mode(bm_subtract)
draw_circle_color(room_width/2,room_height/2,600,c_black,c_dkgray,0)
draw_set_blend_mode(bm_normal)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
if over=1 {
draw_set_color(c_black)
draw_text_transformed(room_width/2+myx,room_height/2+myy,"THE MOON IS SO BRIGHT#I CAN'T SEE ANYTHING#I'M SURROUNDED BY LIGHT#AND IT IS BEAUTIFUL#THIS IS INFINITY",1,1,myrot)
myx+=0.2-random(0.4)
myy+=0.2-random(0.4)
myrot+=0.1-random(0.2)
if round(random(30))=2 myx=0
if round(random(30))=2 myy=0
if round(random(30))=2 myrot=0
draw_set_color(c_white)
}

screen_refresh()
draw_set_color(c_white)
if over=0 {
zdir-=(320-display_mouse_get_y())*0.05
if zdir<-70 zdir=-70
if zdir>70 zdir=70
dir+=(320-display_mouse_get_x())*0.05
display_mouse_set(320,320)
}
// --- end code ---

// ===== EVENT: collision with objPortal4 (type=4, subtype=19) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel4
endlevel=1
// --- end code ---

// ===== EVENT: collision with objCone (type=4, subtype=17) =====
// --- code action ---
fade=0.5
with other instance_destroy()
sound_play(sndPickup)
draw_set_color(make_color_hsv(random(255),random(255),255))
draw_rectangle(0,0,room_width,room_height,0)
draw_set_color(c_white)
// --- end code ---

// ===== EVENT: collision with objPortal3 (type=4, subtype=15) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel3
endlevel=1
// --- end code ---

// ===== EVENT: collision with objSpiral (type=4, subtype=14) =====
// --- code action ---
global.myroom=rmForest
if endlevel=0 global.level+=1
endlevel=1
// --- end code ---

// ===== EVENT: collision with objVertWall (type=4, subtype=13) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel3
endlevel=1
// --- end code ---

// ===== EVENT: collision with objHorWall (type=4, subtype=12) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel3
endlevel=1
// --- end code ---

// ===== EVENT: collision with objPortal2 (type=4, subtype=11) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel2
endlevel=1
// --- end code ---

// ===== EVENT: collision with objGoal (type=4, subtype=10) =====
// --- code action ---
global.myroom=rmForest
if endlevel=0 global.level+=1
endlevel=1
// --- end code ---

// ===== EVENT: collision with objPortal1 (type=4, subtype=8) =====
// --- code action ---
with other instance_destroy()
global.myroom=rmLevel1
endlevel=1
// --- end code ---

// ===== EVENT: collision with objPickUp (type=4, subtype=7) =====
// --- code action ---
with other on=0
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
if over=1 exit
if place_free(x+lengthdir_x(1,dir),y) x+=lengthdir_x(1,dir)
if place_free(x,y+lengthdir_y(1,dir)) y+=lengthdir_y(1,dir)

if !place_free(x+lengthdir_x(1,dir),y+lengthdir_y(1,dir)) z+=1
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
if over=1 exit
if place_free(x+lengthdir_x(1,dir+180),y) x+=lengthdir_x(1,dir+180)
if place_free(x,y+lengthdir_y(1,dir+180)) y+=lengthdir_y(1,dir+180)
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if over=1 exit
if place_free(x+lengthdir_x(1,dir-90),y) x+=lengthdir_x(1,dir-90)
if place_free(x,y+lengthdir_y(1,dir-90)) y+=lengthdir_y(1,dir-90)
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if over=1 exit
if place_free(x+lengthdir_x(1,dir+90),y) x+=lengthdir_x(1,dir+90)
if place_free(x,y+lengthdir_y(1,dir+90)) y+=lengthdir_y(1,dir+90)
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
surface_free(surf)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
fade=0
if global.level=3 and !instance_exists(objWind) {
instance_create(x,y,objWind)
}
if room=rmForest {
if global.level=4 {with objWind instance_destroy()}
if global.level=1 rotation=1
}
if global.level=2 zoom=1
sprite_index=choose(sprTexture1,sprTexture2,sprTexture3,sprTexture4,sprTexture5)
if room=rmLevel2 sprite_index=sprTexture6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if endlevel=0 {
if fade<1 fade+=0.025
} else {
if fade>0 fade-=0.05 else {
endlevel=0
if room=global.myroom room_restart() else {sound_play(sndTransport) if global.myroom=rmForest {bgm_Stop(global.song1) bgm_Play(global.song2,1)} else {bgm_Stop(global.song2) bgm_Play(global.song1,1)} room=global.myroom}
}
}
draw_set_blend_mode(bm_normal)

if zoom=0 d3d_set_projection_ext(x,y,z+8,x+lengthdir_x(lengthdir_x(4,zdir),dir),y+lengthdir_y(lengthdir_x(4,zdir),dir),z+8+lengthdir_y(4,zdir),0,0,1,45*fade,room_width/room_height,2,100000)
if zoom=1 d3d_set_projection_ext(x,y,z+8,x+lengthdir_x(lengthdir_x(4,zdir),dir),y+lengthdir_y(lengthdir_x(4,zdir),dir),z+8+lengthdir_y(4,zdir),0,0,1,(50+lengthdir_x(30,(x+y*2)))*fade,room_width/room_height,2,100000)
if room=rmLevel1 nothing=1 else {
if rotation=1 {
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_translation(x,y,0)
d3d_draw_floor(-500,-500,0,500,500,0,sprite_get_texture(sprite_index,image_index),20,20)
d3d_transform_set_identity()
direction+=1
} else {
if room=rmLevel2 d3d_draw_floor(-500,-509,0,500,491,0,sprite_get_texture(sprite_index,image_index),20,20) 
if room=rmForest d3d_draw_floor(x-500,y-500,0,x+500,y+500,0,sprite_get_texture(sprite_index,image_index),20,20)
}
}
d3d_set_fog(0,0,0,0)
draw_set_alpha(0.01)
draw_set_color(c_black)
d3d_draw_ellipsoid(x-500,y-500,-500,x+500,y+500,500,-1,1,1,12)
draw_set_alpha(1)
draw_set_color(c_white)
d3d_set_fog(true,c_black,0,500)
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
exit
with objPickUp on=0
with objCone instance_destroy()
with objSpiral {
objCamera.x=x
objCamera.y=y
}
with objGoal {
objCamera.x=x
objCamera.y=y
}
endlevel=1
global.myroom=rmLevel2
// --- end code ---
