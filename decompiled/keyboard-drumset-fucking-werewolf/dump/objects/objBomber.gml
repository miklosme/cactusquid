// object objBomber (index 28)
// sprite: sprHumanBomb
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
vibrate=0
my_x=0
my_y=0
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
i=0
repeat (16) {
my_id=instance_create(x,y,objBullet)
my_id.direction=image_angle+i*(360/16)
my_id.image_angle=image_angle+i*(360/16)
my_id.speed=8
i+=1
}
sound_play(sndBomb)
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.speed=8+random(3)
my_id.friction=0.2
my_id.image_xscale=2
my_id.image_yscale=2
my_id.image_blend=merge_color(c_red,c_maroon,random(0.25))
}
instance_destroy()
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
vibrate=1
alarm[2]=45
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
speed=0
alarm[1]=60
my_x=x
my_y=y
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
depth=1000-(y+24)
image_angle=direction
if image_angle>90 and image_angle<270 image_yscale=-3 else image_yscale=3
if vibrate=1 {
x=my_x-4+random(8)
y=my_y-4+random(8)
}
// --- end code ---
