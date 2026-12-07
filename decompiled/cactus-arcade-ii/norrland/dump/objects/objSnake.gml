// object objSnake (index 29)
// sprite: sprSnake
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
vspeed=-32
image_speed=0
image_blend=make_color_hsv(150,80,100)
// --- end code ---

// ===== EVENT: collision with objSwim (type=4, subtype=27) =====
// --- code action ---
with other {
repeat (32) {
my_id=instance_create(x-20+random(40),y-20+random(40),objBubble)
my_id.direction=random(360)
my_id.gravity=0.05
my_id.speed=2+random(3)
my_id.gravity_direction=90
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-200 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=c_dkgray
x-=abs(image_xscale)
draw_snap()
image_blend=c_maroon
x+=abs(image_xscale)
draw_snap()
// --- end code ---
