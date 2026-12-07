// object objFireStarted (index 74)
// sprite: sprSmallFire
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6
image_yscale=3
image_speed=0
image_blend=make_color_hsv(random(30),150,180)
amount=1
index=48
on=0
alarm[0]=120
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
global.my_room=rmFallAsleep
global.text="TROR JA#SKA SOVA LITE"
global.subtext="SHOULD GET SOME SLEEP"
room_goto(rmMessage)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(3))=2 {
image_blend=make_color_hsv(random(30),150,255*amount)
image_index=random(32)
}
if amount>0.2 {
amount-=0.005
my_id=instance_create(x-32+random(64),y-16+random(32),objSmoke)
my_id.direction=random(180)
my_id.speed=random(3)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
