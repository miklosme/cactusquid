// object objRestarter (index 11)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
wait=120
global.h=random(255)
alarm[0]=10+random(200)
on=40
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=100+random(100)
global.h=random(255)
on=100-random(50)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if room=room4 and !instance_exists(objBlock) { if !instance_exists(objBurningBlock) room_goto_next()}
if on>0 on-=1
with all {if round(random(20))=2 and objRestarter.on>0 image_blend=make_color_hsv(global.h,random(255),200+random(55))}
if room=room4 exit
if instance_exists(objChopper) {
if objChopper.speed>0 exit
}
if !instance_exists(objPlayer) {
if wait>0 wait-=1 else room=room0
} else {wait=120}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if room=room4 {
with objBlock alarm[0]=x/4
}
// --- end code ---
