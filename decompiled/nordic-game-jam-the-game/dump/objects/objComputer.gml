// object objComputer (index 11)
// sprite: sprComputer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: mouse left_released (type=6, subtype=7) =====
// --- code action ---
if global.theme=1 exit
with objSurfacer {
color1=make_color_hsv(random(255),150,150)
color2=make_color_hsv(random(255),150,200)
repeat(180) {
surface_set_target(surf)
draw_set_color(color1)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_dkgray)
draw_text_transformed(room_width/4+2,room_height/4+2,"YOU DON'T KNOW#THE THEME YET!",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"YOU DON'T KNOW#THE THEME YET!",2.5,4,0)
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
}
// --- end code ---

// ===== EVENT: mouse left_button (type=6, subtype=0) =====
// --- code action ---
if global.theme=0 exit
if global.progress<1 global.progress+=0.00005 else {
with objSurfacer {
color1=make_color_hsv(random(255),150,150)
color2=make_color_hsv(random(255),150,200)
repeat(180) {
surface_set_target(surf)
draw_set_color(color1)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_dkgray)
draw_text_transformed(room_width/4+2,room_height/4+2,"YOU FINISHED#YOUR GAME!",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"YOU FINISHED#YOUR GAME!",2.5,4,0)
draw_set_valign(fa_top)
surface_reset_target()
my_x1+=-0.2+random(0.4)
my_x2+=-0.2+random(0.4)
if round(random(60))=2 my_x1=3-random(6)
if round(random(60))=2 my_x2=3-random(6)
draw_surface_ext(surf,0,0,2,2,0,c_white,0.25)
draw_surface_ext(surf,my_x1,0,2,2,0,c_lime,0.08)
draw_surface_ext(surf,my_x2,0,2,2,0,c_red,0.08)
screen_refresh()
sleep(3000/180)
}
}
room=rmEnd
}
on=1
alarm[0]=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,1,1,0,color,1)
draw_set_color(color)
draw_rectangle(32,16,32+global.progress*576,32,0)
draw_set_font(font0)
draw_set_halign(fa_center)
if on=1 draw_text_transformed(room_width*0.5,32,"WORKING...",3,3,0)
if objWatch.image_speed>0 draw_text_transformed(room_width*0.5,32,"DRINKING...",3,3,0)
// --- end code ---
