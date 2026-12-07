// object objHouse (index 10)
// sprite: sprHouse
// mask: sprHouseMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-10
image_xscale=2+random(4)
image_yscale=2+random(4)
image_blend=make_color_hsv(random(255),100,150)
depth=1000-y
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-64 and instance_exists(objCar) {
x=room_width+64
y=random(room_height)
while place_meeting(x,y,objRoad) y=random(room_height)
image_xscale=2+random(4)
image_yscale=2+random(4)
image_blend=make_color_hsv(random(255),100,150)
depth=1000-y
} else {
if !instance_exists(objCar) {
instance_destroy()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
y-=image_yscale*2
x+=image_xscale*2
color=image_blend
image_blend=merge_color(color,c_black,0.5)
draw_snap()

y+=image_yscale*2
x-=image_xscale*2
image_blend=color
draw_snap()
// --- end code ---
