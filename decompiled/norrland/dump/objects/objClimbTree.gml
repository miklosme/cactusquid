// object objClimbTree (index 99)
// sprite: sprClimbTree
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=9
image_yscale=12
move_contact_solid(270,-1)
y+=64
image_blend=make_color_hsv(10,40,100)
climbed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if climbed=1 exit
if place_meeting(x,y,objPlayer) {
if objPlayer.sprite_index=sprNorthmanGun {
climbed=1
room_persistent=1
global.my_room=rmClimb
global.text="JA SKA NOG#KLÄTTRA LITE!"
global.subtext="I THINK I'LL#CLIMB THIS TREE!"
room_goto(rmMessage)
}
}
// --- end code ---
