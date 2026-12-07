// object objTrash (index 41)
// sprite: sprTrash
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(100,100,100)
y+=image_xscale
x+=image_xscale
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
with objTrash instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="BETTER GET RID#OF THIS GARBAGE!"
global.text="FÅR GÖRA MIG#AV MED SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
with objTrash instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="BETTER GET RID#OF THIS GARBAGE!"
global.text="FÅR GÖRA MIG#AV MED SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if place_meeting(x,objPlayerHouse.y,objPlayerHouse) {
with objTrash instance_destroy()
objPlayerHouse.play_pick=1
global.subtext="BETTER GET RID#OF THIS GARBAGE!"
global.text="FÅR GÖRA MIG#AV MED SKRÄPET!"
room_persistent=1
global.my_room=rmHouse
room_goto(rmMessage)
}
// --- end code ---
