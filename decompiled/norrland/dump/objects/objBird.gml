// object objBird (index 60)
// sprite: sprBirdIdle
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(2)
image_yscale=2+random(2)
image_blend=make_color_hsv(random(50),100,200)
image_speed=0.2-random(0.05)
image_index=random(100)
dead=0
meated=0
move_contact_solid(270,-1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<view_xview[0]-50 and x>view_xview[0]+view_wview[0]+50 exit
if dead=1 {
repeat (20) {
my_id=instance_create(x-20+random(40),y-20+random(40),objFeather)
my_id.direction=random(360)
my_id.speed=2+random(3)
}
repeat (20) {
my_id=instance_create(x,y,objBloodDrop)
my_id.direction=random(360)
my_id.speed=4+random(8)
}
instance_destroy()
}
if speed>6 speed=6
if speed>0 exit
if point_distance(x,y,objPlayer.x,objPlayer.y)<400 {
gravity_direction=60+random(60)
gravity=0.5
sprite_index=sprBirdFly
image_speed=0.5
sound_play(sndBirdFly)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>view_xview[0]-50 and x<view_xview[0]+view_wview[0]+50 {
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=make_color_hsv(0,0,100)
draw_snap()
}
// --- end code ---
