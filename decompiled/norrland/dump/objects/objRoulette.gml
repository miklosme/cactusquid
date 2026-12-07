// object objRoulette (index 13)
// sprite: sprRoulette
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=15
image_yscale=15
image_blend=c_orange
image_speed=0
wait=0
odds=global.odds
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait=1 {
instance_destroy()
instance_create(x,y,objRouletteRoll)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(make_color_hsv(150,100,120))
if wait=0 {
if keyboard_check(ord('Z')) {
image_index=1
if round(random(4))=2 image_blend=merge_color(c_white,c_teal,0.3+random(0.4))
if round(random(4))=2background_color=merge_color(c_red,c_yellow,random(1))
x=512-32+random(64)
y=240-16+random(32)
draw_text_transformed(512,380,"WAAAAAAAAH!",2,2,0)
} else {
image_index=0
background_color=c_black
x=512
y=255
image_blend=c_olive//merge_color(c_orange,c_teal,0.4)
draw_text_transformed(512,380,"LET'S DO THIS!",2,2,0)
}
} else {
wait-=1
image_index=2
background_color=c_navy
x=512
y=240
image_blend=c_orange
draw_text_transformed(512,380,"*CLICK*",2,2,0)
}

draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
sound_play(sndCock)
// --- end code ---

// ===== EVENT: keyrelease Z (type=10, subtype=90) =====
// --- code action ---
if wait>0 exit
if floor(random(6))<odds {
instance_destroy()
instance_create(512,240,objHeadBlowOff)
} else {
wait=100
sound_play(sndClick)
global.odds+=1
}
// --- end code ---
