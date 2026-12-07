// object objHeart (index 45)
// sprite: sprHeart
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
image_speed=0.2
direction=70
speed=8
dir=0
hp=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
motion_add(point_direction(x,y,objWerewolfContra.x,objWerewolfContra.y),0.2)
if speed>6 speed=6
image_angle=-hspeed*6
dir+=3
if hp<=0 or !instance_exists(objBossHead) {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=merge_color(c_red,c_maroon,random(0.5))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: collision with objContraRocket (type=4, subtype=36) =====
// --- code action ---
hp-=6

with other {
repeat (4) {
my_id=instance_create(x,y,objSmoke)
my_id.image_blend=c_red
my_id.image_xscale=1.5+random(0.5)
my_id.image_yscale=1.5+random(0.5)
my_id.image_angle=direction-180-10+random(20)
}
}

with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with objContraBullet (type=4, subtype=35) =====
// --- code action ---
hp-=1
with other {
my_id=instance_create(x,y,objSmoke)
my_id.image_blend=c_red
my_id.image_xscale=1.5+random(0.5)
my_id.image_yscale=1.5+random(0.5)
my_id.image_angle=direction-180-10+random(20)
instance_destroy() 
}
// --- end code ---
