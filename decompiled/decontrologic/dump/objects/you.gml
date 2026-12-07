// object you (index 1)
// sprite: you_spr
// mask: mask_spr
// parent: -100
// solid=0 visible=1 depth=-1 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
my_id=instance_create(x+4,y-28,message)
my_id.my_text="Today is the first day#at my new job!"
my_id=-100
global.pushed_button=0
global.clogg=0
global.vent_open=0
global.crack_open=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !keyboard_check(vk_left) and !keyboard_check(vk_right) image_index=0
if x<0 {x+=room_width room_goto_previous()}
if x>room_width {x-=room_width room_goto_next()}
// --- end code ---

// ===== EVENT: collision with examine (type=4, subtype=8) =====
// --- code action ---
if instance_exists(message) or !keyboard_check(vk_up) exit
my_id=instance_create(x+4,y-28,message)
my_id.my_text=other.my_text
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if instance_exists(message) exit
image_index+=0.5 if place_free(x+2,y) x+=2
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if instance_exists(message) exit
image_index-=0.5 if place_free(x-2,y) x-=2
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
persistent=1
if room=beyond_crack x=open_crack.x+8
if room=the_crack and x>10 and x<310 x=open_crack.x+8
// --- end code ---
