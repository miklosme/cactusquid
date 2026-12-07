// object objTree (index 51)
// sprite: sprTrees
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(80),100,100)
image_speed=0
image_index=random(100)
image_xscale=3+random(2.5)
image_yscale=3.5+random(4)
depth+=random(3)
y=448
my_x=x
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>view_xview[0]-100 and x<view_xview[0]+view_wview[0]+100 {
color=image_blend
x=view_xview[0]*(0.5-(depth-7)*0.04)+my_x
draw_snap()
}
// --- end code ---
