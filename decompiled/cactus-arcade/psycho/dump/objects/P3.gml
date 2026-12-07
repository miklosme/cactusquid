// object P3 (index 20)
// sprite: sprP3
// mask: sprite20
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

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
active=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check_direct(vk_left) and !keyboard_check_direct(vk_right) {if sprite_index=sprP3 {image_index=0 image_speed=0}}
if place_free(x,y+1) {image_index=1 gravity=0.4 hspeed=0 image_speed=0} else {gravity=0}
if vspeed>8 vspeed=8
if !instance_exists(P2) and !instance_exists(death) and !instance_exists(P4) {active=1 persistent=1}
if instance_exists(P4) {if P4.on=0 {active=0 persistent=0}}
if instance_exists(messager) {image_speed=0 image_index=0 active=0}
if alarm[0]>0 active=0
if active=0
{
if instance_exists(P2) {if P2.x>x image_xscale=2 else image_xscale=-2}
}
if active=0 and on=1 and instance_exists(P2)
{
if point_distance(x,y,P2.x,P2.y)<200
{
on=0 my_id=instance_create(x,y,messager) my_id.message[0]="BIG GUY: Hey tom! How's it going? Did you find Jimmy yet?#I can't take much more of this mess!" my_id.message[1]="TOM: I don't know what to say, Mitch...#He's dead. He killed himself..." my_id.message[2]="Mitch: Damn it, Tom! How the hell did you let that happen?!#Now we're never going to straight things out!" my_id.message[3]="Tom: I know. It's a mess, Mitch... Maybe we can do this on our#own if you get down here and help me." my_id.message[4]="Mitch: You know I won't go down there! Those spikes freak me#out! Who the hell keeps putting them everywhere?!" my_id.message[5]="Tom: I guess I'll have to do this alone then..." my_id.messages=5
}
}
if floor(hspeed)=0 {hspeed=0 sprite_index=sprP3}
if keyboard_check_direct(vk_left) and active=1 and sprite_index=sprP3
{
if place_free(x-4,y) x-=4 image_speed=0.2
image_xscale=-2
}
if keyboard_check_direct(vk_right) and active=1 and sprite_index=sprP3
{
if place_free(x+4,y) x+=4 image_speed=0.2
image_xscale=2
}
if floor(abs(hspeed))>0 {if image_index<1 image_index+=0.1 image_speed=0 friction=0.5}
if abs(vspeed)>0 {friction=0 hspeed=0}

if !place_free(x+hspeed,y) hspeed=0
if x>room_width {x-=room_width {if room=room_last do_nothing() else room_goto_next()}}
if x<0 {x+=room_width if room=room_first or room=room3 {if room=room3 sound_play(change) do_nothing()} else room_goto_previous()}
if y>room_height {instance_destroy() sound_play(die) instance_create(x,room_height-2,death)}
// --- end code ---

// ===== EVENT: collision with dangerous (type=4, subtype=6) =====
// --- code action ---
if abs(hspeed)>0.1 {if other.object_index=bunny {with other {instance_create(x,y,death) sound_play(die) instance_destroy() exit}}}
instance_destroy()
instance_create(x,y,death)
sound_play(die)
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
move_contact_solid(direction,-1)
vspeed=0
image_index=0
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if active=0 or sprite_index=sprP3punch exit
if !place_free(x,y+1) {sound_play(jump) vspeed=-9}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
sound_play(step)
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if instance_number(P3)>1
{
with P3 {if active=0 instance_destroy()}
}
if room=room13
{
if instance_number(P4)=0 instance_create(416,208,P4)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if active=0 or speed>0 exit
if !place_free(x,y+1) 
{
image_speed=0
sprite_index=sprP3punch
hspeed=image_xscale*4
image_index=0
sound_play(punch)
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if active=0 or abs(hspeed)>0 exit
if !place_free(x,y+1) {image_index=0 sound_play(step) image_index=round(image_index)}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if active=0 exit
if abs(hspeed)>0 exit
if !place_free(x,y+1) {image_index=0 sound_play(step) image_index=round(image_index)}
// --- end code ---

// ===== EVENT: keyrelease up (type=10, subtype=38) =====
// --- code action ---
if vspeed<0 vspeed=vspeed*0.25
// --- end code ---
