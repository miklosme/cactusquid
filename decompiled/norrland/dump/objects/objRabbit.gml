// object objRabbit (index 68)
// sprite: sprRabbitIdle
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(2)
image_yscale=2+random(2)
image_blend=make_color_hsv(random(50),100,100)
image_speed=0.2-random(0.05)
image_index=random(100)
dead=0
move_contact_solid(270,-1)
meated=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<view_xview[0]-50 and x>view_xview[0]+view_wview[0]+50 exit
if dead=1 {
if sprite_index=sprRabbitDie nothing=1 else {
repeat (20) {
my_id=instance_create(x,y,objBloodDrop)
my_id.direction=random(360)
my_id.speed=4+random(8)
}
image_index=1
sprite_index=sprRabbitDie
image_speed=0.25
}
speed=0
exit
}
if speed>0 {
if place_free(x,y+1) move_contact_solid(270,5)
if !place_free(x,y) move_outside_solid(90,16)
if point_distance(x,y,objPlayer.x,objPlayer.y)>700 {sprite_index=sprRabbitIdle speed=0 image_speed=0.2-random(0.05)}
exit
}
if point_distance(x,y,objPlayer.x,objPlayer.y)<400 {
if objPlayer.x<x hspeed=6 else hspeed=-6
image_xscale=sign(hspeed)*abs(image_xscale)
sprite_index=sprRabbit
image_speed=0.5
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprRabbitDie {
image_speed=0
image_index=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>view_xview[0]-50 and x<view_xview[0]+view_wview[0]+50 {
color=image_blend
image_blend=c_black
x-=image_xscale
y-=image_xscale
draw_snap()
x+=image_xscale
y+=image_xscale
image_blend=color
draw_snap()
}
// --- end code ---
