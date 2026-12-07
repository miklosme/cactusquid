// object spark (index 122)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
size=1+round(random(1))
h=50
friction=0.15
speed=random(6)
direction=random(360)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_line_width_color(x,y,x+lengthdir_x(speed*3,direction-180),y+lengthdir_y(speed*3,direction-180),size,make_color_hsv(h,random(255),255),c_black)
if speed=0 instance_destroy()
// --- end code ---
