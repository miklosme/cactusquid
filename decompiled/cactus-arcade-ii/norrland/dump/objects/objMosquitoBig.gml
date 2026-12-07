// object objMosquitoBig (index 77)
// sprite: sprMosquitoBig
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
wait=100+random(1200)
image_speed=0.5
image_xscale=2
image_yscale=2
my_x=300+random(600)
my_y=40+random(400)
sound_loop(sndMosquito)
image_blend=make_color_hsv(120,50,200)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if wait>0 and image_speed>0.1 {
wait-=1
if round(random(20))=2 my_x=300+random(600)
if round(random(20))=2 my_y=40+random(400)
motion_add(point_direction(x,y,my_x,my_y),1.5)
if speed>15 speed=15
} else {
if !place_meeting(x,y,objMosquitoArm) {
my_x=objMosquitoArm.x
my_y=64+random(room_height-128)
direction=point_direction(x,y,my_x,my_y)
speed=16
}
}
// --- end code ---

// ===== EVENT: collision with objSlap (type=4, subtype=92) =====
// --- code action ---
if abs(other.x-x)>56 exit
if other.hspeed>0 exit
i=0
repeat (8) {
my_id=instance_create(x,y,objBloodSplat)
my_id.direction=i*45
my_id.speed=12
my_id.image_angle=frac(i*0.5)*90
my_id.gravity=0.2
i+=1
}
sound_stop(sndMosquito)
instance_destroy()
sound_play(sndThrowHook)
// --- end code ---

// ===== EVENT: collision with objMosquitoArm (type=4, subtype=91) =====
// --- code action ---
image_speed=0
image_index=0
speed=0
background_color=make_color_hsv(0,100,60)
sound_stop(sndMosquito)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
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
