// object objStopper (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
random_set_seed(0)
alarm[0]=40+random(100)
time=0
on=1
lastx=objCamera.x
lasty=objCamera.y
objCamera.fade=1
objCamera.rotation=0
depth=y*0.01
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
time+=1
random_set_seed(time)
alarm[0]=40+random(100)+100*on
on=!on
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(0,0,0,0)
draw_set_color(c_white)
d3d_set_lighting(1)
d3d_light_define_point(2,x-400,y+400,8,1000000,make_color_hsv(random(255),random(255),255))
d3d_light_enable(2,1)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(direction)
d3d_transform_add_rotation_y(direction*1.25)
d3d_transform_add_rotation_x(direction*0.75)
d3d_transform_add_translation(x+200,y,96)
d3d_draw_block(-64,-64,-64,64,64,64,-1,1,1)
d3d_transform_set_identity()
if on=1 {
direction+=1
if objCamera.x!=lastx or objCamera.y!=lasty room_restart()
}
d3d_set_lighting(0)
d3d_set_fog(true,c_black,0,500)
lastx=objCamera.x
lasty=objCamera.y
// --- end code ---
