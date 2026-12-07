// object objHeadBlowOff (index 15)
// sprite: sprHeadBlowOff
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=15
image_yscale=15
image_blend=c_white
image_speed=0
alarm[0]=120
shake=30
sound_play(sndShoot)
sound_play(sndDrum)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
gravity=0.2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gravity=0 {
x=512-shake+random(shake*2)
y=240-shake+random(shake*2)
}
if shake>0 shake-=0.5
if image_index<5 image_index+=0.25
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>room_height+180 {
global.my_room=rmForrest1
global.text="TILLBAKS TILL#VERKLIGHETEN!"
global.subtext="BACK TO REALITY!"
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
background_color=c_red
draw_snap()
// --- end code ---
