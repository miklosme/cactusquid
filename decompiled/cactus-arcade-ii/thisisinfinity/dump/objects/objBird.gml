// object objBird (index 2)
// sprite: sprBirdWalk
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
z=0
zspeed=0
alarm[0]=10+random(200)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if speed>0.5 exit
if speed>0 {image_index=0 speed=0} else speed=0.25
direction=random(360)
sprite_index=sprBirdWalk
alarm[0]=30+random(50)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if point_distance(x,y,objCamera.x,objCamera.y)>500 instance_destroy()
z+=zspeed
if speed<0.5 image_index+=speed+zspeed
if speed>0.5 {image_angle=lengthdir_x(10,(x+y*2)*3) image_index+=0.2 direction+=-1+random(2) zspeed+=0.1-random(0.2) exit}
if point_distance(x,y,objCamera.x,objCamera.y)<20 {zspeed=random(1) speed=1.5-zspeed direction=point_direction(objCamera.x,objCamera.y,x,y) sprite_index=sprBirdFly}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_camera(sprite_index,image_index,x,y,z+8,0.4,0.4,0)
// --- end code ---
