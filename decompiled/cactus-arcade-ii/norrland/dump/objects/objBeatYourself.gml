// object objBeatYourself (index 71)
// sprite: sprBeatYourself
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=10
image_yscale=7
image_speed=0
flash=0
on=0
index=0
target=0
start=0
hurt=0
left=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>680 {
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=1 {
if image_index<3 and image_index>0 image_index+=0.25
if image_index>3 image_index+=0.25
if image_index=3 start=0
if image_index=7 or image_index=0 start=0
if start=0 hurt+=1
}
if hurt>0 and hurt<23 hurt-=0.05 else {if hurt>23 {if sprite_index=sprBeatYourself sound_play(sndKO) sprite_index=sprBeatUp} else hurt=0}
if sprite_index=sprBeatUp y+=8

if on=1 flash=random(50) else flash=0
i=0
repeat (round(hurt)) {
draw_set_color(make_color_hsv(random(flash),128,120+random(flash*2)))
draw_rectangle(0,10+i*20,room_width,10+i*20+10,0)
i+=1
}
x-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(0,0,200)
x+=image_xscale
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if sprite_index=sprBeatUp exit
if start=0 {
start=1
image_index+=0.5
on=1 alarm[0]=30
if left=0 sound_play(sndPunch1) else sound_play(sndPunch2)
left=!left
}
// --- end code ---
