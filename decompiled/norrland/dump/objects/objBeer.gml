// object objBeer (index 36)
// sprite: sprBeer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=5
image_yscale=8
image_blend=make_color_hsv(50,120,180)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y+100,objPlayerHouse) {
instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="SOME BEER#NEVER HURTS!"
global.text="LITE ÖL KAN#VÄL INTE SKADA!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y+100,objPlayerHouse) {
instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="SOME BEER#NEVER HURTS!"
global.text="LITE ÖL KAN#VÄL INTE SKADA!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y+100,objPlayerHouse) {
instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="SOME BEER#NEVER HURTS!"
global.text="LITE ÖL KAN#VÄL INTE SKADA!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---
