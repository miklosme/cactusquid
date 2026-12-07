// object bgpiece (index 10)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=4
v=gameplay.v+0.1
image_blend=make_color_hsv(0,120,v*255)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
direction+=diradd
if diradd<-0.01 diradd+=0.01 else {if diradd>0.01 diradd-=0.01 else diradd=0}
//v=0.4+lengthdir_x(0.15,my_dir)
//my_dir+=6
image_angle=direction
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-50 or y<-50 or x>room_width+50 or y>room_height+50 instance_destroy()
// --- end code ---
