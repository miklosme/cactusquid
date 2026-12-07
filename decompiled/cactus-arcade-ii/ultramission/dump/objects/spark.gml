// object spark (index 9)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.1
direction=random(360)
speed=2+random(4)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=-y*(1/16)
if speed<=0.1 instance_destroy()
if place_meeting(x,y,block) instance_destroy()
// --- end code ---

// ===== EVENT: collision with block1 (type=4, subtype=3) =====
// --- code action ---
move_bounce_solid(0)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_line_color(x,y,x+lengthdir_x(speed*3,direction-180),y+lengthdir_y(speed*3,direction-180),c_yellow,c_white)
// --- end code ---
