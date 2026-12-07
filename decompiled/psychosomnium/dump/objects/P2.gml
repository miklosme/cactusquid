// object P2 (index 5)
// sprite: sprP2
// mask: sprite4
// parent: player
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=-2
image_yscale=2
image_speed=0
active=0
on=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
with P3
{
my_id=instance_create(x,y,messager)
my_id.message[0]="MITCH: Not you too, tom!" my_id.message[1]="Mitch: I should've helped you out when you needed me..." my_id.messages=1
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
active=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check_direct(vk_left) and !keyboard_check_direct(vk_right) image_index=0
if place_free(x,y+1) {image_index=1 gravity=0.4} else gravity=0
if vspeed>8 vspeed=8
if !instance_exists(P1) and !instance_exists(death) {active=1 persistent=1}
if instance_exists(messager) {active=0 image_index=0} 
if alarm[0]>0 active=0
if active=0 and on=1 and instance_exists(P1)
{
if point_distance(x,y,P1.x,P1.y)<320
{
on=0 my_id=instance_create(x,y,messager) my_id.message[0]="STRANGER: Jimmy! You're finally here? Come on over to this#side, I need you to do something for me!" my_id.message[1]="JIMMY: But there's a wall between us!#I don't think I can get to your side..." my_id.message[2]="Stranger: Don't worry about that! It's your dream, Jimmy!#You set the rules here. Just come on over! Hurry!" my_id.messages=2
}
}
if keyboard_check_direct(vk_left) and active=1 
{
if place_free(x-4,y) x-=4 image_index+=0.2
image_xscale=-2
}
if keyboard_check_direct(vk_right) and active=1 
{
if place_free(x+4,y) x+=4 image_index+=0.2
image_xscale=+2
}

if x>room_width {x-=room_width {if room=room_last do_nothing() else room_goto_next()}}
if x<0 {x+=room_width if room=room_first or room=room3 {if room=room3 sound_play(change) do_nothing()} else room_goto_previous()}
if y>room_height {instance_destroy() sound_play(die) instance_create(x,room_height-2,death)}
// --- end code ---

// ===== EVENT: collision with dangerous (type=4, subtype=6) =====
// --- code action ---
instance_destroy()
instance_create(x,y,death)
sound_play(die)
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,speed)
vspeed=0
image_index=0
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if active=0 exit
if !place_free(x,y+1) {sound_play(jump) vspeed=-7}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
sound_play(step)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if active=0 exit
if !place_free(x,y+1) {image_index=0 sound_play(step)}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if active=0 exit
if !place_free(x,y+1) {image_index=0 sound_play(step)}
// --- end code ---

// ===== EVENT: keyrelease up (type=10, subtype=38) =====
// --- code action ---
if vspeed<0 vspeed=vspeed*0.25
// --- end code ---
