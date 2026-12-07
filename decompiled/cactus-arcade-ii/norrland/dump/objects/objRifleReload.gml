// object objRifleReload (index 49)
// sprite: sprRifle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
x=512
y=-100
image_xscale=7
image_yscale=4
image_blend=make_color_hsv(0,0,200)
target=0
back=0
my_string=""
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_string=""
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(0,125,180))
draw_rectangle(0,0,room_width,y+64,0)
draw_set_color(make_color_hsv(0,125,100))
draw_rectangle(0,y+64,room_width,y+72,0)
if image_index<target image_index+=0.25
if image_index>target image_index-=0.25
x=view_xview[0]+512
if image_index=4 back=1
if keyboard_check(ord('X')) and (global.ammo<4 or image_index>0) {
if y<64 y+=16
} else {
if y>-64 y-=16
}
image_blend=c_dkgray
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=make_color_hsv(0,0,200)
draw_snap()
draw_sprite_ext(sprAmmo,global.ammo,view_xview[0]+48,386,8,5,0,objPlayer.image_blend,1)
if string_length(my_string)>0 {
draw_set_font(font4)
draw_set_halign(fa_right)
draw_set_color(c_dkgray) 
draw_rectangle(view_xview[0]+view_wview[0]-48,424,view_xview[0]+view_wview[0]-60-string_width(my_string)*2,450,0)
draw_set_color(make_color_hsv(0,100,100))
draw_text_transformed(view_xview[0]+view_wview[0]-59,424,my_string,2,2,0)
draw_set_color(make_color_hsv(0,0,200))
draw_text_transformed(view_xview[0]+view_wview[0]-54,424,my_string,2,2,0)
draw_set_halign(fa_left)
}
if global.ammo=4 exit
last_index=image_index
x=view_xview[0]+108
y-=image_xscale
sprite_index=sprReloadInstructions
if back=1 {
if last_index>2 image_index=2 else image_index=3
} else {
if last_index<2 image_index=0 else image_index=1
}
image_blend=c_black
draw_snap()
x=view_xview[0]+108-image_xscale
y+=image_xscale
sprite_index=sprReloadInstructions
image_blend=make_color_hsv(0,0,200)
draw_snap()
sprite_index=sprRifle
image_index=last_index
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if !keyboard_check(ord('X')) or global.ammo=4 exit
if image_index=2 {
target=0
if back=1 {
global.ammo=4
back=0
}
sound_play(sndSnap)
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if !keyboard_check(ord('X')) or global.ammo=4 exit
if image_index=4 {
target=2
sound_play(sndCock)
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if !keyboard_check(ord('X')) or global.ammo=4 exit
if image_index=0 { 
target=2
sound_play(sndClick)
}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if !keyboard_check(ord('X')) or global.ammo=4 exit
if image_index=2 {
target=4
sound_play(sndCloseGun)
with objPlayer {
my_id=instance_create(x+image_xscale*5,y-image_yscale*3,objRound)
my_id.direction=90+image_xscale*random(9)
my_id.speed=4+random(3)
}
}
// --- end code ---
