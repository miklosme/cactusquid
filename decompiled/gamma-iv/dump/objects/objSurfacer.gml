// object objSurfacer (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-6 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_automatic_draw(false)
surf=surface_create(room_width,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
size=0
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !surface_exists(surf) {
surf=surface_create(room_width,room_height)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
}

if !instance_exists(objGamma) and !instance_exists(objPlayer) and !instance_exists(objCreatePlayers) and !instance_exists(objDebris) {
surface_free(surf)
if instance_exists(objPickUp) room_restart() else {if room=room_last room=rmTitle else room_goto_next()}
exit
}
screen_redraw()
surface_set_target(surf)
draw_set_alpha(0.02)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
draw_set_color(c_white)

if instance_exists(objGamma) draw_rectangle(384-size*4,384-size*4,384+size*4,384+size*4,1)
if size<384 size+=1 else size=0

if room=rmLevel3 and instance_exists(objPlayer) {
draw_line_width(global.player[0].x,global.player[0].y,global.player[1].x,global.player[1].y,4)
draw_line_width(global.player[2].x,global.player[2].y,global.player[3].x,global.player[3].y,4)
}

if room=rmLevel8 {
with objPlayer {
global.myx=x
global.myy=y
with objPlayer {
if x!=global.myx and y!=global.myy draw_line_width(x,y,global.myx,global.myy,4)
}
}
}

if room=rmLevel7 and instance_exists(objPlayer) {
draw_line_width(room_width,global.player[0].y,global.player[0].x,global.player[0].y,4)
draw_line_width(global.player[1].x,0,global.player[1].x,global.player[1].y,4)
draw_line_width(0,global.player[2].y,global.player[2].x,global.player[2].y,4)
draw_line_width(global.player[3].x,room_height,global.player[3].x,global.player[3].y,4)
}

if room=rmLevel4 and instance_exists(objPlayer) {
draw_line_width(room_width,room_height,global.player[0].x,global.player[0].y,4)
draw_line_width(room_width,0,global.player[1].x,global.player[1].y,4)
draw_line_width(0,0,global.player[2].x,global.player[2].y,4)
draw_line_width(0,room_height,global.player[3].x,global.player[3].y,4)
}

if room=rmLevel5 and instance_exists(objPlayer) {
draw_line_width(room_width,room_height/2,global.player[0].x,global.player[0].y,4)
draw_line_width(room_width/2,0,global.player[1].x,global.player[1].y,4)
draw_line_width(0,room_height/2,global.player[2].x,global.player[2].y,4)
draw_line_width(room_width/2,room_height,global.player[3].x,global.player[3].y,4)
}

if room=rmLevel6 and instance_exists(objPlayer) {
with objPlayer {startx=room_width/2 starty=0}
}

with objPlayer {
if room=rmLevel2 or room=rmLevel6 draw_line_width(x,y,startx,starty,4)
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with objPickUp {
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with objDebris {
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
with objGamma {
if visible=1 draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
screen_redraw()
surface_reset_target()
draw_set_alpha(0.02)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
repeat (4) {
chance=floor(random(3))
if chance=0 draw_set_blend_mode(bm_add)
if chance=1 draw_set_blend_mode(bm_subtract)
draw_surface_ext(surf,-4+random(8),-4+random(8),1,1,0,make_color_hsv(random(255),random(255),255),random(1))
draw_set_blend_mode(bm_normal)
}
screen_refresh()
// --- end code ---
