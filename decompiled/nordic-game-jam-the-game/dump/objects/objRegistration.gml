// object objRegistration (index 6)
// sprite: sprRegistration
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
wait=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
if mouse_x>x and mouse_x<x+48 and mouse_y>y and mouse_y<y+16 image_blend=c_white else image_blend=global.color
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if wait>0 exit
if global.theme=0 and global.reg=1 exit
if global.theme=1 and global.wifi=1 exit
if image_blend=c_white {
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
if global.theme=0 and global.reg=0 {draw_text_transformed(room_width/4+2,room_height/4+2,"YOU ARE NOW REGISTERED#FOR NORDIC GAME JAM!",2.5,4,0)}
if global.theme=1 and global.reg=1 and global.teamreg=0 {draw_text_transformed(room_width/4+2,room_height/4+2,"YOUR TEAM IS NOW REGISTERED#FOR NORDIC GAME JAM!",2.5,4,0)}
if global.teamreg=1 {draw_text_transformed(room_width/4+2,room_height/4+2,"YOU NOW HAVE WIFI!",2.5,4,0)}
draw_set_color(color2)
if global.theme=0 or global.reg=0 {draw_text_transformed(room_width/4,room_height/4,"YOU ARE NOW REGISTERED#FOR NORDIC GAME JAM!",2.5,4,0)}
if global.theme=1 and global.reg=1 and global.teamreg=0 {draw_text_transformed(room_width/4,room_height/4,"YOUR TEAM IS NOW REGISTERED#FOR NORDIC GAME JAM!",2.5,4,0)}
if global.teamreg=1 {draw_text_transformed(room_width/4,room_height/4,"YOU ARE NOW REGISTERED#FOR NORDIC GAME JAM!",2.5,4,0)}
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
if global.theme=0 or global.reg=0 {global.reg=1 exit}
if global.theme=1 and global.reg=1 and global.teamreg=0 {global.teamreg=1 exit} 
if global.teamreg=1 {global.wifi=1 exit}
}
// --- end code ---
