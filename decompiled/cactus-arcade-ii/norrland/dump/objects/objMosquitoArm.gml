// object objMosquitoArm (index 91)
// sprite: sprMosquitoArm
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=room_height/64
image_blend=make_color_hsv(20,100,160)
background_color=make_color_hsv(70,100,60)
wait=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objMosquitoBig) {
if objMosquitoBig.speed=0 {
global.text="JÄVLA MYGG!"
global.subtext="FUCKING MOSQUITOS!"
global.my_room=rmForrest1
if wait>0 wait-=1 else room_goto(rmMessage)
}
} else {
global.text="FICK DEN JÄVELN!"
global.subtext="GOT THAT SUCKER!"
global.my_room=rmForrest1
if wait>0 wait-=1 else room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if instance_exists(objMosquitoBig) and !instance_exists(objSlap) {
if objMosquitoBig.speed=0 exit
my_id=instance_create(1024,objMosquitoBig.y,objSlap)
sound_play(sndSwing)
}
// --- end code ---
