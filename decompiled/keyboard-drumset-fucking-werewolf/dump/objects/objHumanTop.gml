// object objHumanTop (index 25)
// sprite: sprHumantop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
direction=point_direction(x,y,objWerewolfTop.x,objWerewolfTop.y)
speed=3
image_speed=0.2
alarm[0]=120+random(60)
image_xscale=3
image_yscale=3
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
my_id=instance_create(x+lengthdir_x(32,image_angle),y+lengthdir_y(32,image_angle),objBullet)
my_id.direction=image_angle
my_id.image_angle=image_angle
my_id.speed=8
alarm[1]=100
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
speed=0
image_speed=0
alarm[1]=60
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=1000-(y+24)
if speed=0 image_angle=point_direction(x,y,objWerewolfTop.x,objWerewolfTop.y) else image_angle=direction
if image_angle>90 and image_angle<270 image_yscale=-3 else image_yscale=3
// --- end code ---
