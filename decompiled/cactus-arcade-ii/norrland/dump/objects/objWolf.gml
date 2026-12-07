// object objWolf (index 67)
// sprite: sprWolfIdle
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15+random(0.2)
image_index=random(100)
image_blend=make_color_hsv(10,50,120)
image_xscale=(4+random(2))*(1-round(random(1))*2)
image_yscale=5-random(1)
move_contact_solid(270,-1)
blood=100
dead=0
step=0
meated=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if sprite_index=sprWolfIdle {
image_speed=0.25
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0 {
if place_free(x,y) move_contact_solid(270,5)
if !place_free(x,y) y-=12
if step>0 step-=1 else {
step=7
if x>view_xview[0]-50 and x<view_xview[0]+view_wview[0]+100 sound_play(sndBearStep)
}
}
if dead=1 {
friction=0.5
if sprite_index=sprWolfDie nothing=1 else {
if sprite_index=sprWolfIdle image_xscale=-image_xscale
sound_play(sndHeadBlow2)
sound_play(sndBloodFlow1)
if abs(hspeed)>0 image_xscale=-sign(hspeed)*abs(image_xscale)
sprite_index=sprWolfDie
image_index=1
image_speed=0.25
}
if blood>0 {
blood-=1
my_id=instance_create(x-image_xscale*2-10+random(20),y+image_yscale*1+image_index*image_yscale-10+random(20),objBloodDrop)
my_id.direction=90+image_xscale*5+random(image_xscale*12)
my_id.speed=4+random(8)+blood*0.02
}
exit
}

if point_distance(x,y,objPlayer.x,objPlayer.y)<400 and dead=0 and speed=0 {
if sprite_index=sprWolfIdle {
sound_play(sndGrowl1)
if objPlayer.x<x {
image_xscale=-abs(image_xscale)
hspeed=-9
} else {
image_xscale=abs(image_xscale)
hspeed=9
}
}
sprite_index=sprWolf
image_speed=0.4
} else {
if x<view_xview[0]+view_wview[0] and x>view_xview[0] and round(random(150))=2 {
sound_play(sndGrowl1)
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprWolfDie image_speed=0
if sprite_index=sprWolfIdle {
alarm[0]=200+random(100)
image_speed=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if x>view_xview[0]-100 and x<view_xview[0]+view_wview[0]+100 {
x-=image_xscale
y-=image_xscale
image_blend=c_black
draw_snap()
image_blend=make_color_hsv(0,0,150)
y+=image_xscale
x+=image_xscale
draw_snap()
}
// --- end code ---
