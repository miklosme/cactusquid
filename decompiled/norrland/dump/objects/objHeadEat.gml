// object objHeadEat (index 87)
// sprite: sprHeadEat
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=5
my_id1=instance_create(1048,64+random(room_height-128),objHandFeed)
my_id2=instance_create(1048+512,64+random(room_height-128),objHandFeed)
while round(my_id2.y*(8/room_height))=round(my_id1.y*(8/room_height)) my_id2.y=64+random(room_height-128)

image_speed=0
background_color=make_color_hsv(0,100,70)
sound_loop(sndEatBg)
wait=100
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0
image_index=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objHandFeed) {
if wait>0 wait-=1 else {
global.text=string_upper("GOTT ATT ÄTA!")
global.subtext="EATING'S GOOD!"
global.my_room=rmForrest1
room_goto(rmMessage)
}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<room_height-64 y+=8
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>64 y-=8
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
sound_stop(sndEatBg)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
i=0
repeat (10)
{
draw_set_color(c_black)
draw_rectangle(0,i*48,room_width,i*48+24,0)
i+=1
}
background_color=make_color_hsv(0,100,70+random(image_speed*200))

color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
// --- end code ---
