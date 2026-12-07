// object car (index 14)
// sprite: sprCar
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-2
image_blend=c_green
energie=5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) or !instance_exists(castle) speed=0
// --- end code ---

// ===== EVENT: collision with grenade (type=4, subtype=25) =====
// --- code action ---
if energie>10 {with other instance_destroy() energie-=10 exit}
h=random(255)
s=random(255)
v=255
repeat (5) {my_id=instance_create(x,y,explosion) my_id.h=h my_id.s=s my_id.v=v}
instance_destroy()
controller.shake=10
controller.combotime=100
sound_play(global.ex[floor(random(5))])
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
if energie>0 {with other instance_destroy() energie-=1 exit}
h=random(255)
s=random(255)
v=255
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.h=h my_id.s=s my_id.v=v}
instance_destroy()
controller.shake=3
controller.combotime=100
sound_play(global.ex[floor(random(5))])
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
