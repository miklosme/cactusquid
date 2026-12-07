// object Giant_Jed (index 20)
// sprite: sprite18
// mask: -1
// parent: important
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
repeat 20
{
instance_create(random(room_width),random(room_height),blood)
}
tedfuzz.message="Giant Jed: I'm gonna eat#you, just like I ate your#friends and bananas!!!!"
tedfuzz.message_time=300
alarm[0]=280
energie=10
sound_play(dino_sound)
on=0
instance_create(100,200,Ped_head)
instance_create(540,220,Zed_head)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 and instance_exists(tedfuzz)
{
direction=point_direction(x,y,tedfuzz.x,tedfuzz.y)
speed=1
}
image_angle=-1+random(2)
// --- end code ---

// ===== EVENT: collision with coconut (type=4, subtype=19) =====
// --- code action ---
if energie>0 {if other.hit=0 energie-=1} else 
{
repeat 10 instance_create(x-60+random(120),y-60+random(120),blood) 
tedfuzz.message="Tedfuzz: Take that!#You dang dirty ape!!"
tedfuzz.message_time=200
tedfuzz.progress+=1 instance_destroy()
}
with other hit=1
other.direction=point_direction(x,y,other.x,other.y)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
with other 
{
repeat 10 instance_create(x-60+random(120),y-60+random(120),blood)
instance_destroy()
}
// --- end code ---
