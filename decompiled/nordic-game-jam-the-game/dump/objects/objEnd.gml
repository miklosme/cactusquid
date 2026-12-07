// object objEnd (index 20)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.my_text1="You made this awesome "+gametype()+" where you#are this "+animal()+" who's "+activity()+"#and there's these "+evils()+" who#"+activity2()+"."
if global.reg=0 global.my_text2="But unfortunately you#forgot to register,#and got disqualified..."
if global.teamreg=0 and global.reg=1 global.my_text2="But unfortunately you#forgot to register your team,#and got disqualified..."
if global.teamreg=1 and global.reg=1 and global.wifi=0 global.my_text2="But you had no wifi#so you couldn't submit#your game! So close."
if global.teamreg=1 and global.reg=1 and global.wifi=1 global.my_text2="Unfortunately, almost#everyone else made#a similar game and#yours wasn't the best."
global.my_text3="Maybe next year!"


with objSurfacer {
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
draw_text_transformed(room_width/4+1,room_height/4+1,string_upper(global.my_text1),1.5,2,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,string_upper(global.my_text1),1.5,2,0)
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
draw_text_transformed(room_width/4+2,room_height/4+2,string_upper(global.my_text2),2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,string_upper(global.my_text2),2.5,4,0)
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
draw_text_transformed(room_width/4+2,room_height/4+2,string_upper(global.my_text3),2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,string_upper(global.my_text3),2.5,4,0)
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

game_end()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---

// --- end code ---
