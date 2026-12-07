// object objPlayer (index 2)
// sprite: sprPlayer
// mask: mskPlayer
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
//image_blend=make_color_hsv(120,100,155)
reload=0
ammo=global.maxammo
magreload=global.mreload
fuel=4
jump=0
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with objDoor reload=30
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if ammo<=0
{
if magreload=global.mreload sound_play(sndreload)
if magreload>0 magreload-=1 else {magreload=global.mreload ammo=global.maxammo}
}
if reload>0 reload-=1
if place_free(x,y+1) {image_index=1 gravity=0.075} else {if global.jetpack=1 {if fuel<4 fuel+=0.25} gravity=0}
/*
if y<0 {if place_free(x,y+room_height) y+=room_height}
if x<0 {if place_free(x+room_width,y) x+=room_width}
if y>room_height {if place_free(x,y-room_height) y-=room_height}
if x>room_width {if place_free(x-room_width,y) x-=room_width}*/
if vspeed>8 vspeed=8
// --- end code ---

// ===== EVENT: collision with objCancer (type=4, subtype=18) =====
// --- code action ---
explode(x,y+8)
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objTurret (type=4, subtype=12) =====
// --- code action ---
explode(x,y+8)
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.solid=0 exit
move_contact_solid(direction,1+speed)
vspeed=0
if place_free(x,y-1) image_index=0.25
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if jump=1 exit
if place_free(x,y+1) { if global.jetpack=1 {if fuel>0 {fuel-=0.1 if place_free(x,y-1) vspeed-=0.175 my_id=instance_create(x-image_xscale*3,y+8,objSmoke) my_id.vspeed=1+random(0.5)}}}
if vspeed<-3.2 vspeed=-3.2
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
shoot()
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if keyboard_check(vk_left) or keyboard_check(vk_right) or speed>0 or keyboard_check(vk_up) {sprite_index=sprPlayer exit}
sprite_index=sprPlayerCrouch
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if place_free(x+2,y) 
{
x+=2
if place_free(x,y+2) and (!place_free(x,y+4)) and vspeed=0 y+=2
}
else
{
if place_free(x+2,y-2) {vspeed=0 y-=2 x+=2 move_contact_solid(270,2)}
}
image_index+=0.2
image_xscale=1
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if place_free(x-2,y) 
{
x-=2
if place_free(x,y+2) and (!place_free(x,y+4)) and vspeed=0 move_contact_solid(270,4)
}
else
{
if place_free(x-2,y-2) {vspeed=0 y-=2 x-=2 move_contact_solid(270,2)}
}
image_index+=0.2
image_xscale=-1
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>room_height instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(1)
draw_my_sprite()
if global.jetpack=1 {draw_set_color(merge_color(c_maroon,c_green,fuel*0.25)) if fuel<4 and fuel>0 draw_line(x-4,y+18,x-4+fuel*2,y+18) draw_sprite_ext(sprJetPack,image_index,x,y,image_xscale,image_yscale,image_angle,c_white,1)}
if keyboard_check(vk_up) {addx=image_xscale*0 addy=-4 yscale=image_xscale angle=90 xscale=1} else {addx=0 if sprite_index=sprPlayerCrouch addy=3 else addy=0 yscale=1 xscale=image_xscale angle=0}
draw_sprite_ext(global.gun,image_index,x+addx,y+addy+7,xscale,yscale,angle,c_gray,1) 

if ammo<=0 and magreload>0
{
draw_set_color(merge_color(c_maroon,c_green,(magreload/global.mreload))) draw_line(x-4,y+20,x-4+(magreload/global.mreload)*8,y+20)
}

draw_set_color(c_white) 
draw_set_font(font2)
draw_set_halign(fa_center)
draw_text(x,y-12,string(ammo)+"/"+string(global.maxammo))
draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if keyboard_check(vk_down) {
ammo=0
sound_play(sndreload)
exit
}
if !place_free(x,y+1) {jump=1 sound_play(jump1) vspeed=-3.2}
// --- end code ---

// ===== EVENT: keypress R (type=9, subtype=82) =====
// --- code action ---
ammo=0
sound_play(sndreload)
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if global.bombs>0 and (!instance_exists(objBomb))
{
global.bombs-=1
instance_create(x,y+5,objBomb)
}
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
jump=0
if vspeed<0 vspeed=vspeed*0.5
// --- end code ---

// ===== EVENT: keyrelease down (type=10, subtype=40) =====
// --- code action ---
if keyboard_check(vk_left) or keyboard_check(vk_right) or speed>0 or keyboard_check(vk_up) {sprite_index=sprPlayer exit}
sprite_index=sprPlayerCrouch
// --- end code ---
// --- code action ---
sprite_index=sprPlayer
// --- end code ---
