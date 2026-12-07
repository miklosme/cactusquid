// object objKeitaTakahashi (index 13)
// sprite: sprTakahashi
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
word[0]="Focus"
word[1]="Think"
word[2]="Relax"
word[3]="Shout"
word[4]="Friends"
alarm[0]=900
x=room_width*0.5
y=room_height
image_xscale=11
image_yscale=11
background_color=make_color_hsv(random(255),150,100)
color=make_color_hsv(random(255),150,200)
image_blend=color
current=0
image_speed=0

sound_loop(sndKeita)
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
draw_text_transformed(room_width/4+2,room_height/4+2,"GLOBAL GAME JAM#KEYNOTE SPEAKER:##KEITA TAKAHASHI",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"GLOBAL GAME JAM#KEYNOTE SPEAKER:##KEITA TAKAHASHI",2.5,4,0)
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

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=900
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
draw_text_transformed(room_width/4+2,room_height/4+2,string_upper(objKeitaTakahashi.word[objKeitaTakahashi.current]),2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,string_upper(objKeitaTakahashi.word[objKeitaTakahashi.current]),2.5,4,0)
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


if current<4 current+=1 else {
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
draw_text_transformed(room_width/4+2,room_height/4+2,"AND THE THEME IS:#EXTINCTION",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"AND THE THEME IS:#EXTINCTION",2.5,4,0)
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
global.theme=1
sound_stop(sndKeita)
room=rmGameJam
}
}
image_index+=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
