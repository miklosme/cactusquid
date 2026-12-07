// object player (index 0)
// sprite: stand_spr
// mask: sprite7
// parent: -100
// solid=0 visible=1 depth=-10 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity_direction=270
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if !keyboard_check(vk_left) and !keyboard_check(vk_right)
{
if sprite_index=climb_spr or sprite_index=roof_spr nothing=1 else sprite_index=stand_spr
if sprite_index=roof_spr image_speed=0
}
if place_free(x,y+1) and place_free(x,y-1)
{
if place_free(x+2,y) and place_free(x-2,y)
{
gravity=0.2
sprite_index=jump_spr
}
else
{
gravity=0 vspeed=0
sprite_index=climb_spr
if place_free(x-3,y) image_xscale=1 else image_xscale=-1
if !keyboard_check(vk_up) and !keyboard_check(vk_down) image_speed=0 else image_speed=0.2
if keyboard_check(ord('Z')) image_speed=0
}
}
else
{
gravity=0
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=28) =====
// --- code action ---
instance_destroy()
instance_create(x,y,die)
with throwing_star instance_destroy()
// --- end code ---

// ===== EVENT: collision with object6 (type=4, subtype=6) =====
// --- code action ---
move_contact_solid(direction,2)
vspeed=0
if place_free(x,y-1) sprite_index=walk_spr else sprite_index=roof_spr
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,2)
vspeed=0
if place_free(x,y-1) sprite_index=walk_spr else sprite_index=roof_spr
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
image_speed=0
if instance_exists(throwing_star) or reload>0 exit
if keyboard_check(vk_up)
{
my_id=instance_create(x,y-4,throwing_star)
my_id.direction=90
reload=30 exit
}
if keyboard_check(vk_down)
{
my_id=instance_create(x,y+24,throwing_star)
my_id.direction=270
reload=30 exit
}
if keyboard_check(vk_left)
{
my_id=instance_create(x-16,y+10,throwing_star)
my_id.direction=180
reload=30 exit
}
if keyboard_check(vk_right)
{
my_id=instance_create(x+16,y+10,throwing_star)
my_id.direction=0
reload=30 exit
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if sprite_index=roof_spr y+=1
if place_free(x+2,y) and place_free(x-2,y) exit
if place_free(x,y+1) y+=1
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if place_free(x+2,y)
{
image_xscale=1
x+=2
if place_free(x,y-2) and sprite_index=roof_spr
{
x+=2
y-=2
image_xscale=-1
keyboard_clear(vk_right)
}
sprite_index=walk_spr
image_speed=0.2
if place_free(x,y+1) and gravity>0 image_speed=0.4  else {if place_free(x,y+1) sprite_index=roof_spr}
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if place_free(x+2,y) and place_free(x-2,y) exit
if place_free(x+1,y) plus=-2 else plus=2 
if place_free(x,y-1) y-=1
if place_free(x+2,y) and place_free(x-2,y) {x+=plus sprite_index=stand_spr}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if keyboard_check(ord('Z')) exit
if place_free(x-2,y) 
{
image_xscale=-1
x-=2
if place_free(x,y-2) and sprite_index=roof_spr
{
y-=2
image_xscale=1
keyboard_clear(vk_left)
}
sprite_index=walk_spr
image_speed=0.2
if place_free(x,y+1) and gravity>0 image_speed=0.4 else {if place_free(x,y+1) sprite_index=roof_spr}
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if room=end_room
{
instance_create(x,y,player_end)
instance_destroy()
}
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x>room_width {x-=638 if room=final_room {room=end_room exit} room_goto_next()}
if x<0 {x+=638 room_goto_previous()}
if y>room_height
{
y-=480
if room=the_ninja {room=below exit}
if room=final_room {room=get_up exit}
if room=end_room {room=game_over exit}
}
if y<0
{
y+=480
if room=get_up {room=final_room exit}
if room=below {room=the_ninja exit}
}
// --- end code ---

// ===== EVENT: keypress X (type=9, subtype=88) =====
// --- code action ---
if !place_free(x,y+1) 
{
vspeed=-5
sound_play(jumpsnd)
}
// --- end code ---
