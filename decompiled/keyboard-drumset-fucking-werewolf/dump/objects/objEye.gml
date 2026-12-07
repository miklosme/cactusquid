// object objEye (index 40)
// sprite: sprEye
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
gravity=0.3
image_speed=0
hp=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objBossHead) {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=merge_color(c_red,c_maroon,random(0.5))
my_id.image_xscale=3
my_id.image_yscale=3
my_id.image_speed=0.2
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: collision with objJumpThrough2 (type=4, subtype=41) =====
// --- code action ---
if y+16-abs(vspeed)>other.y exit
if vspeed>0 {vspeed=-(abs(vspeed+1))
image_speed=0.35}
// --- end code ---

// ===== EVENT: collision with objContraRocket (type=4, subtype=36) =====
// --- code action ---

repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=merge_color(c_red,c_maroon,random(0.5))
my_id.image_xscale=3
my_id.image_yscale=3
my_id.image_speed=0.2
}
instance_destroy()
// --- end code ---

// ===== EVENT: collision with objContraBullet (type=4, subtype=35) =====
// --- code action ---
hp-=1
if hp<=0 {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=4+random(3)
my_id.image_blend=merge_color(c_red,c_maroon,random(0.5))
my_id.image_xscale=3
my_id.image_yscale=3
my_id.image_speed=0.2
}
instance_destroy()
}
with other {
my_id=instance_create(x,y,objSmoke)
my_id.image_blend=c_red
my_id.image_xscale=1.5+random(0.5)
my_id.image_yscale=1.5+random(0.5)
my_id.image_angle=direction-180-10+random(20)
instance_destroy()
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
