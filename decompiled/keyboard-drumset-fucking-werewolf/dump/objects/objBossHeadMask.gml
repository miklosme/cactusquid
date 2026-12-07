// object objBossHeadMask (index 78)
// sprite: sprBosshead01
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
hp=110
image_xscale=3
image_yscale=3
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
objBossBody.shake=15
myx=x-64+random(128)
myy=y-64+random(128)
repeat (4) {
repeat (12) {
my_id=instance_create(myx-64+random(128),myy-64+random(128),objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=merge_color(c_yellow,c_orange,random(1))
my_id.image_xscale=4
my_id.image_yscale=4
my_id.image_speed=0.2
}
}
// --- end code ---

// ===== EVENT: collision with objContraRocket (type=4, subtype=36) =====
// --- code action ---
with other {
repeat (8) {
my_id=instance_create(x,y,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=2+random(2)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=1.5
my_id.image_yscale=1.5
my_id.image_speed=0.2
}
 instance_destroy()
}
hp-=6
if hp<=0 instance_destroy()
objBossBody.shake=6
// --- end code ---

// ===== EVENT: collision with objContraBullet (type=4, subtype=35) =====
// --- code action ---
hp-=1
with other {
my_id=instance_create(x,y,objSmoke)
my_id.image_blend=make_color_hsv(220,255,255-random(55))
my_id.image_xscale=1.5+random(0.5)
my_id.image_yscale=1.5+random(0.5)
my_id.direction=random(360)
my_id.speed=random(2)
my_id.image_angle=direction-180-10+random(20)
instance_destroy()
}
if hp<=0 instance_destroy()
// --- end code ---
