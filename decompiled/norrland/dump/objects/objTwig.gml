// object objTwig (index 76)
// sprite: sprDeadTree
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gravity>0 {
on=0
if !place_free(x,y) {
move_outside_solid(90,-1)
gravity=0
speed=0
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
color=image_blend
if on=1 shake_x=parent.shake_x else shake_x=0
x+=shake_x
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=color
y+=image_xscale
x+=image_xscale
draw_snap()
x-=shake_x
// --- end code ---
