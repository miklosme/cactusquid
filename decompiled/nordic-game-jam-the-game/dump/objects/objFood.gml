// object objFood (index 10)
// sprite: sprFood
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=floor(random(7))
if round(random(3))=2 image_index=2
if image_index=0 {global.name="EGG" image_blend=c_white}
if image_index=1 {global.name='"SAUCE"' image_blend=merge_color(c_olive,c_yellow,0.5)}
if image_index=2 {
image_blend=merge_color(c_maroon,c_gray,random(0.5))
global.name=choose('"SALAMI"','"HAM"','"BEEF"','"SAUSAGE"','"MEAT"')
}
if image_index=3 {image_blend=c_green global.name="SALLAD"}
if image_index=4 {image_blend=c_white global.name="ONION"}
if image_index=5 {image_blend=c_olive global.name="POTATO"}
if image_index=6 {image_blend=c_white global.name="FORK"}
if image_index=7 {image_blend=c_white global.name="KNIFE"}
image_xscale=8
image_yscale=8
y=-50
vspeed=4
image_speed=0
wait=3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
if vspeed>0 {
x=round(mouse_x*0.1)*10
if x<64 x=64
if x>room_width-64 x=room_width-64
} else exit
if !place_free(x,y) {
if speed>0 {
if place_free(room_width*0.5,-50) and wait=0 instance_create(room_width*0.5,-50,objFood) else {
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
draw_text_transformed(room_width/4+2,room_height/4+2,"NORDIC GAME JAM#SANDWICH DELUXE",2.5,4,0)
draw_set_color(color2)
draw_text_transformed(room_width/4,room_height/4,"NORDIC GAME JAM#SANDWICH DELUXE",2.5,4,0)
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
sound_stop(sndEat)
room=rmGameJam
}
}
speed=0
}
// --- end code ---
