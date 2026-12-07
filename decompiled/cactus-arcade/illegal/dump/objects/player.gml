// object player (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
display_mouse_set(320,240)
r=0
armed=object6.armed
speed=4
direction=270
energie=object6.energie
limit=object6.limit
my_dir=0
active=1
// --- end code ---
action_set_friction(0.1, /*relative=*/0);

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if r=16 and active=1
{
if mouse_check_button(mb_right) and limit>0 nothing=1 else
{
if display_mouse_get_x()<300 display_mouse_set(300,display_mouse_get_y())
if display_mouse_get_x()>340 display_mouse_set(340,display_mouse_get_y())
if display_mouse_get_y()<220 display_mouse_set(display_mouse_get_x(),220)
if display_mouse_get_y()>260 display_mouse_set(display_mouse_get_x(),260)
motion_add(point_direction(320,240,display_mouse_get_x(),display_mouse_get_y()),point_distance(320,240,display_mouse_get_x(),display_mouse_get_y())/global.sensitivity)
display_mouse_set(320,240)
if speed>0.5 image_angle=direction
}
}
if my_dir>360 my_dir=0 else my_dir+=4
if energie<limit and !mouse_check_button(mb_left) energie+=1
//direction=point_direction(320,240,display_mouse_get_x(),display_mouse_get_y())
//speed+=point_distance(320,240,display_mouse_get_x(),display_mouse_get_y())/20
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=18) =====
action_kill_object();

// ===== EVENT: collision with shoot_door (type=4, subtype=8) =====
// --- code action ---
if other.visible=1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with armed_door (type=4, subtype=7) =====
// --- code action ---
if other.visible=1 instance_destroy()
// --- end code ---

// ===== EVENT: collision with wall (type=4, subtype=1) =====
// --- code action ---
if r>15 instance_destroy()
// --- end code ---

// ===== EVENT: mouse global_right_pressed (type=6, subtype=54) =====
// --- code action ---
if armed=1 and limit>0 display_mouse_set(x+lengthdir_x(10,image_angle),y+lengthdir_y(10,image_angle)+lengthdir_y(1,my_dir)+12)
// --- end code ---

// ===== EVENT: mouse global_left_button (type=6, subtype=50) =====
// --- code action ---
if armed=1 and energie>0 and active=1
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=12+speed
my_bullet.direction=image_angle
energie-=1
sound_play(shoot)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if active=1
{
if room=room_last {if x>room_width or y>room_height {show_message('End of demo') game_end() exit}}

if x>room_width {room_goto_next() x-=800}
if x<0 {if room=room16 x=0 else {room_goto_previous() x+=800}}
if y>room_height {room_goto_next() y-=576}
if y<0 {room_goto_previous() y+=576}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if r<16 r+=0.5 else r=16
draw_set_alpha(1)
draw_set_color(c_black)
draw_circle(x,y+lengthdir_y(1,my_dir),r,0)
draw_set_alpha(0.5+random(0.5))
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_lime)
if r>0 draw_circle(x,y+lengthdir_y(1,my_dir),r,1)
if armed=1 and r=16 {if limit>0 and mouse_check_button(mb_right) nothing=1 else draw_circle(x+lengthdir_x(10,image_angle),y+lengthdir_y(10,image_angle)+lengthdir_y(1,my_dir),3,1)}
if mouse_check_button(mb_right) and armed=1 and limit>0 and active=1
{
draw_circle(mouse_x,mouse_y,3,1)
image_angle=point_direction(x,y,mouse_x,mouse_y)
}
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if keyboard_check(vk_shift) 
{
armed=1
limit=100
room_goto_next()
}
// --- end code ---
