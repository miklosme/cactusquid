// object objSwim (index 27)
// sprite: sprSwim
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=5
image_blend=merge_color(c_olive,c_gray,0.5)
dir=0
image_speed=0
friction=0.05
sound_play(sndSubmarine)
wait=10
alarm[1]=120
alarm[2]=1200
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
instance_create(x,480,objSnaker)
speed=0
sound_play(sndMarble)
sound_play(sndMarble)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
sound_play(sndSubmarine)
alarm[1]=alarm[2]*0.1
if alarm[1]<15 alarm[1]=15
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 wait-=0.1+speed else {
wait=20
instance_create(x-20+random(40),y-20+random(40),objBubble)
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
motion_add(270,0.1)
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
motion_add(0,0.1)
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
motion_add(90,0.1)
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
motion_add(180,0.1)
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x<=0 hspeed=abs(hspeed)
if y<=0 vspeed=abs(vspeed)
if y>=room_height vspeed=-abs(vspeed)
if x>=room_width hspeed=-abs(hspeed)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if speed>3 speed=3
background_color=merge_color(c_black,c_navy,0.4-lengthdir_x(0.2,dir)+random(0.1))
draw_snap()
dir+=4
image_index+=0.05+speed*0.025
// --- end code ---
