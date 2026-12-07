// object objStove (index 33)
// sprite: sprStove
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=8
image_blend=make_color_hsv(130,100,180)
fire=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if fire>0 {
if round(random(10))=2 {
my_id=instance_create(x-32+random(64),y-32-random(32),objSmoke)
my_id.direction=random(360)
my_id.speed=random(2)
}
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if fire=1 {
sound_play(sndBurnTrash)
fire=2 
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(130,100,180)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
if !instance_exists(objTrash) {
if fire=0 {
fire=1
global.subtext="I'LL JUST BURN#THE TRASH!"
global.text="JA FÅR VÄL#BRÄNNA SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)

}
}
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
if !instance_exists(objTrash) {
if fire=0 {
fire=1
global.subtext="I'LL JUST BURN#THE TRASH!"
global.text="JA FÅR VÄL#BRÄNNA SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)

}
}
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
if !instance_exists(objTrash) {
if fire=0 {
fire=1
global.subtext="I'LL JUST BURN#THE TRASH!"
global.text="JA FÅR VÄL#BRÄNNA SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)

}
}
}
// --- end code ---
