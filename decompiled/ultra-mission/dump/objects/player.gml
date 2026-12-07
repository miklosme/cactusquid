// object player (index 0)
// sprite: sprite0
// mask: sprite6
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_dir=0
global.fail=0
instance_create(x,y,gun)
instance_create(x,y,aim)
view_enabled=1
view_visible[0]=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
restart_game()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

depth=-y*(1/16)
if !keyboard_check(ord('A')) and !keyboard_check(ord('W')) and !keyboard_check(ord('S')) and !keyboard_check(ord('D')) {image_speed=0 image_index=0}
dist=point_distance(x,y,mouse_x,mouse_y)
dir=point_direction(x,y,mouse_x,mouse_y)
if dist>8 dist=8
gun.x=x+lengthdir_x(dist,dir)
gun.y=y+lengthdir_y(dist,dir)
if mouse_x>x image_xscale=1 else image_xscale=-1
if !instance_exists(objective) and global.fail=0 {sound_play(pickup) with gun instance_destroy() with aim instance_destroy() instance_destroy() my_id=instance_create(x,y,soul) my_id.direction=point_direction(x,y,collector.x,collector.y)-180 my_id.speed=2}
// --- end code ---

// ===== EVENT: collision with bigprojectile (type=4, subtype=23) =====
// --- code action ---
global.fail=2
collector.alarm[0]=60
sound_play(die)
i=0
repeat (16) instance_create(x,y,blood)
repeat (5)
{
my_id=instance_create(x,y,limbs)
my_id.image_index=i
if i=1 my_id.image_index=5
my_id.direction=18+i*72
my_id.speed=3
i+=1
}
if collector.shake<4 collector.shake=4
instance_destroy()
with gun instance_destroy()
with aim instance_destroy()
// --- end code ---

// ===== EVENT: collision with ebullet (type=4, subtype=18) =====
// --- code action ---
global.fail=2
collector.alarm[0]=60
sound_play(die)
i=0
repeat (16) instance_create(x,y,blood)
repeat (5)
{
my_id=instance_create(x,y,limbs)
my_id.image_index=i
if i=1 my_id.image_index=5
my_id.direction=18+i*72
my_id.speed=3
i+=1
}
if collector.shake<4 collector.shake=4
instance_destroy()
with gun instance_destroy()
with aim instance_destroy()
// --- end code ---

// ===== EVENT: keyboard W (type=5, subtype=87) =====
// --- code action ---
if y<4 exit
if place_free(x,y-2) y-=2
image_speed=0.2
// --- end code ---

// ===== EVENT: keyboard S (type=5, subtype=83) =====
// --- code action ---
if y>room_height-4 exit
if place_free(x,y+2) y+=2
image_speed=0.2
// --- end code ---

// ===== EVENT: keyboard D (type=5, subtype=68) =====
// --- code action ---
if x>room_width-4 exit
if place_free(x+2,y) x+=2
image_speed=0.2
// --- end code ---

// ===== EVENT: keyboard A (type=5, subtype=65) =====
// --- code action ---
if x<4 exit
if place_free(x-2,y) x-=2
image_speed=0.2
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
sound_play(step)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
dir=point_direction(x,y,mouse_x,mouse_y)
if dir>=0 and dir<180 draw_gun()
draw_outline(sprite_index,image_index,x,y)
if dir>=180 draw_gun()
// --- end code ---
