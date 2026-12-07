// object objPlayerHouse (index 40)
// sprite: sprNorthman
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6
image_yscale=12
image_blend=make_color_hsv(30,100,180)
image_speed=0
play_pick=0
wait=180
message=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if play_pick=1 {
play_pick=0
sound_play(choose(sndPick1,sndPick2))
}
if !instance_exists(objTrash) and !instance_exists(objRifle) and !instance_exists(objFishingRod) and !instance_exists(objBeer) {
if wait>0 wait-=1 else {
if message=0 {
message=1
global.text="SKOGEN KALLAR!"
global.subtext="NATURE'S CALLING"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
}
} else {
if x<0 x=0
if x>room_width x=room_width
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
image_xscale=6
x+=6
image_index+=0.5
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
image_xscale=-6
x-=6
image_index+=0.5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(objTrash) and !instance_exists(objRifle) and !instance_exists(objFishingRod) and !instance_exists(objBeer) {
room_goto_next()
} else {
if x<0 x=0
if x>room_width x=room_width
}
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
