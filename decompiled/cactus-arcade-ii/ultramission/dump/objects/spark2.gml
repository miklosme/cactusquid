// object spark2 (index 22)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
motion_add(direction,0.05)
draw_line_color(x,y,x+lengthdir_x(speed*3,direction-180),y+lengthdir_y(speed*3,direction-180),c_aqua,c_white)
if speed>1.2 instance_destroy()
// --- end code ---
