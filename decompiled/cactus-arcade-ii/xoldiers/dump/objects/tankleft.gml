// object tankleft (index 8)
// sprite: sprTankLeft
// mask: mask8x8
// parent: -100
// solid=1 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1
energie=7
image_blend=c_green
reload=100
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) or !instance_exists(castle) exit
if reload>0 reload-=1 else {controller.sh3=1 my_id=instance_create(x-5,y+2,enemybullet) reload=100 my_id.image_blend=c_lime my_id.hspeed=-2}
// --- end code ---

// ===== EVENT: collision with grenade (type=4, subtype=25) =====
// --- code action ---
if energie>10 {with other instance_destroy() energie-=10 exit}
h=random(255)
s=random(255)
v=255
repeat (5) {my_id=instance_create(x,y,miniexplosion) my_id.h=h my_id.s=s my_id.v=v}
instance_destroy()
controller.shake=3
controller.combotime=100
controller.levelscore+=50
controller.multiplier+=0.1
controller.combo+=50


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
controller.levelscore+=50
controller.multiplier+=0.1
controller.combo+=50


sound_play(global.ex[floor(random(5))])
// --- end code ---
