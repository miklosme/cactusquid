// object objSurfacer (index 19)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_automatic_draw(false)
surf=surface_create(room_width*0.5,room_height*0.5)
surface_set_target(surf)
draw_clear_alpha(c_black,0)
surface_reset_target()
my_x1=0
my_x2=0
on=0


color1=make_color_hsv(random(255),150,150)
color2=make_color_hsv(random(255),150,200)
repeat(280) {
surface_set_target(surf)
draw_set_color(color1)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_dkgray)
draw_text_transformed(room_width/4+1,room_height/4+1,"TEAM SWEDEN PRESENTS",1.5,2,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"TEAM SWEDEN PRESENTS",1.5,2,0)
draw_set_valign(fa_top)
surface_reset_target()
my_x1+=-0.2+random(0.4)
my_x2+=-0.2+random(0.4)
if round(random(60))=2 my_x1=3-random(6)
if round(random(60))=2 my_x2=3-random(6)
draw_surface_ext(surf,0,0,2,2,0,c_white,0.5)
draw_surface_ext(surf,my_x1,0,2,2,0,c_lime,0.16)
draw_surface_ext(surf,my_x2,0,2,2,0,c_red,0.16)
screen_refresh()
sleep(3000/180)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
surface_set_target(surf)
screen_redraw()
surface_reset_target()
my_x1+=-0.2+random(0.4)
my_x2+=-0.2+random(0.4)
if round(random(60))=2 my_x1=3-random(6)
if round(random(60))=2 my_x2=3-random(6)
draw_surface_ext(surf,0,0,2,2,0,c_white,0.25)
draw_surface_ext(surf,my_x1,0,2,2,0,c_lime,0.08)
draw_surface_ext(surf,my_x2,0,2,2,0,c_red,0.08)
if round(random(120))=2 on=1
if round(random(3))=2 on=0
if on=1 {if room=rmDenmark nothing=1 else {sound_play(sndFSHHH) draw_sprite_ext(sprSweden,0,320,240,24,24,0,c_white,0.6)}}
screen_refresh()
// --- end code ---
