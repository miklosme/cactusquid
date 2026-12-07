// object calibrate (index 60)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
display_mouse_set(320,240)
r=0
my_dir=0
active=1
global.sensitivity=30
// --- end code ---
action_set_friction(0.1, /*relative=*/0);

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if r=16 and mouse_check_button(mb_right)
{
if display_mouse_get_x()<300 display_mouse_set(300,display_mouse_get_y())
if display_mouse_get_x()>340 display_mouse_set(340,display_mouse_get_y())
if display_mouse_get_y()<220 display_mouse_set(display_mouse_get_x(),220)
if display_mouse_get_y()>260 display_mouse_set(display_mouse_get_x(),260)
motion_add(point_direction(320,240,display_mouse_get_x(),display_mouse_get_y()),point_distance(320,240,display_mouse_get_x(),display_mouse_get_y())/global.sensitivity)
display_mouse_set(320,240)
if speed>0.5 image_angle=direction
}
if my_dir>360 my_dir=0 else my_dir+=4
//direction=point_direction(320,240,display_mouse_get_x(),display_mouse_get_y())
//speed+=point_distance(320,240,display_mouse_get_x(),display_mouse_get_y())/20
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>room_width x=room_width
if y>room_height y=room_height
if x<0 x=0 
if y<0 y=0
if r<16 r+=0.5 else r=16
draw_set_alpha(1)
draw_set_color(c_black)
draw_circle(x,y+lengthdir_y(1,my_dir),r,0)
draw_set_alpha(0.5+random(0.5))
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_lime)
if r>0 draw_circle(x,y+lengthdir_y(1,my_dir),r,1)
draw_set_alpha(1)
// --- end code ---
