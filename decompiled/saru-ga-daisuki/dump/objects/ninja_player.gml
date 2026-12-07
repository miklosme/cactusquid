// object ninja_player (index 17)
// sprite: ninja_walk
// mask: sprite24
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check(vk_left) and !keyboard_check(vk_right) {image_speed=0 image_index=0}
if place_free(x,y+1)
{
gravity=0.2
sprite_index=ninja_jump
}
else
{
gravity=0
sprite_index=ninja_walk
}
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=28) =====
// --- code action ---
instance_destroy()
instance_create(x,y,die)
with water_bearer on=0
// --- end code ---

// ===== EVENT: collision with object6 (type=4, subtype=6) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
// --- end code ---

// ===== EVENT: keyboard X (type=5, subtype=88) =====
// --- code action ---
if place_meeting(x,y+1,block) 
{
vspeed=-6
sound_play(jumpsnd)
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
image_speed=0.5
if place_free(x+4,y) x+=4
image_xscale=1
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
image_speed=0.5
if place_free(x-4,y) x-=4
image_xscale=-1
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
if x>room_width {x-=638 room_goto_next()}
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
