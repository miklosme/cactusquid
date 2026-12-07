// object objRifle (index 38)
// sprite: sprRifleSmall
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(30,100,180)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
instance_destroy()
objPlayerHouse.sprite_index=sprNorthmanGun
objPlayerHouse.play_pick=1
global.subtext="NO HUNTING TRIP#WITHOUT MY RIFLE!"
global.text="INGEN JAKT#UTAN GEVÄRET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
instance_destroy()
objPlayerHouse.sprite_index=sprNorthmanGun
objPlayerHouse.play_pick=1
global.subtext="NO HUNTING TRIP#WITHOUT MY RIFLE!"
global.text="INGEN JAKT#UTAN GEVÄRET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
instance_destroy()
objPlayerHouse.sprite_index=sprNorthmanGun
objPlayerHouse.play_pick=1
global.subtext="NO HUNTING TRIP#WITHOUT MY RIFLE!"
global.text="INGEN JAKT#UTAN GEVÄRET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---
