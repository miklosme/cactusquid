// object objTerrain (index 20)
// sprite: sprSpikes
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(random(60),120,90+random(20))
image_xscale=4
image_yscale=2.5
x=room_width+256
depth=1000
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<192 {
x=room_width
background_color=image_blend
if !instance_exists(objHouse) {
if image_blend=c_black room_goto(rmCarCrash) else image_blend=c_black
}
if image_blend!=c_black image_blend=make_color_hsv(random(60),120,90+random(20))
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(objCar) hspeed=-objCar.my_speed
draw_snap()
draw_set_color(image_blend)
draw_rectangle(x+192,0,room_width,room_height,0)
// --- end code ---
