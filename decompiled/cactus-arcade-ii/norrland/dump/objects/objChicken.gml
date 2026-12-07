// object objChicken (index 2)
// sprite: sprChicken
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=2
gravity=0.1
vspeed=-3
index=0
image_blend=c_teal
wait=120
sound_loop(sndBuild)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_speed>0 image_speed-=0.005
if vspeed<-3 vspeed=-3
// --- end code ---

// ===== EVENT: collision with objFire (type=4, subtype=0) =====
// --- code action ---
if other.amount<0.2 exit
instance_destroy()
instance_create(x,y,objBurningChicken)
objBurningChicken.alarm[0]=100
sound_stop(sndBuild)
sound_play(sndBurn)
i=0
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=i*45
my_id.speed=5
i+=1
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
room_goto(rmChickenDie)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()

if y>objFire.y {vspeed=0 image_index=3 y=objFire.y if wait>0 wait-=1 else {sound_stop(sndBuild) sound_play(sndCock) room_goto(rmChickenFinish)}}
/*if index=0 {
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
}

if index<31 {
index+=1
draw_set_color(c_black)
draw_rectangle(room_width,room_height,0,(480/31)*(index),0)
}*/
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
image_speed=0.4
vspeed-=1.5
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
image_speed=0.4
vspeed-=1.5
// --- end code ---
