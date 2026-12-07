// object P4 (index 24)
// sprite: sprite22
// mask: sprite4
// parent: player
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
image_xscale=-2
image_yscale=2
active=0
image_speed=0
on=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
active=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x,y+1) and place_free(x,y-1) {gravity=0.1 y+=lengthdir_x(0.1,my_dir)} else {if !place_free(x,y+1) gravity=0}
my_dir+=4
if !place_free(x,y+vspeed) vspeed=0
if vspeed>4 vspeed=4
if vspeed<-4 vspeed=-4
if instance_exists(P3)
{
if point_distance(x,y,P3.x,P3.y)<200 and on=1
{
P3.solid=1 on=0 my_id=instance_create(x,y,messager) my_id.message[0]="Mitch: Hey, you! Bee guy!" my_id.message[1]="Bee: Hi there! I'm McBee *bzzz* nice to meetcha!" my_id.message[2]="Mitch: Man, you gotta help me! Please find the magician...#Tell him that Jimmy's dead! It's really important..." my_id.message[3]="McBee: What magician? *BZZZ* And who's Timmy?#I don't get it... *BZZZ*"  my_id.message[4]="Mitch: I don't think an explanation would help... It's a complex#situation. Just please do it. You're our only hope..." my_id.message[5]="McBee: Alright. I'll do it! But I have to tell you, my memory is#a bit on the short side... But I'll do my best! *BZZZ*" my_id.messages=5
}
}
if active=1 and keyboard_check_direct(vk_left)
{
if place_free(x-4,y) x-=4
image_speed=1
image_xscale=-2
}
if active=1 and keyboard_check_direct(vk_right)
{
if place_free(x+4,y) x+=4
image_speed=1
image_xscale=2
}

if on=0 {active=1 persistent=1}
if instance_exists(messager) active=0
if alarm[0]>0 active=0

if x>room_width {x-=room_width {if room=room_last do_nothing() else room_goto_next()}}
if x<0 {x+=room_width if room=room_first {do_nothing()} else room_goto_previous()}
if y>room_height or y<0 {instance_destroy() sound_play(die) if y<0 y=2 if y>room_height y=room_height-2 instance_create(x,y,death)} 
if image_speed<0.05 image_speed=0.05
// --- end code ---

// ===== EVENT: collision with dangerous (type=4, subtype=6) =====
// --- code action ---
instance_destroy()
instance_create(x,y,death)
sound_play(die)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=image_speed*0.8
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if active=1 {with player {if object_index=P4 do_nothing() else active=0}}
if instance_number(object_index)>1
{
with object_index {if active=0 instance_destroy()}
}
if room=room13 room_set_persistent(room13,1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---

// ===== EVENT: keypress F11 (type=9, subtype=122) =====
// --- code action ---
if instance_exists(dangerous) sound_play(punch)
with dangerous {instance_destroy()}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if active=0 exit
vspeed-=2
image_speed=1
// --- end code ---
