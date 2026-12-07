// object factory (index 10)
// sprite: sprFactory
// mask: mask16x16
// parent: -100
// solid=1 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_teal
energie=12
reload=120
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
controller.levelscore+=500
controller.multiplier+=0.1
controller.combo+=500
sound_play(global.ex[floor(random(5))])
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
if energie>0 {with other instance_destroy() energie-=1 exit}
h=random(255)
s=random(255)
v=255
repeat (5) {my_id=instance_create(x,y,explosion) my_id.h=h my_id.s=s my_id.v=v}
instance_destroy()
controller.shake=10
controller.combotime=100
controller.levelscore+=500
controller.multiplier+=0.1
controller.combo+=500
sound_play(global.ex[floor(random(5))])
// --- end code ---
