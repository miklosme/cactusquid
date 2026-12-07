// object objSkeletonTopdown (index 87)
// sprite: sprBones
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
direction=60+random(60)
speed=10+random(6)
limity=y-64+random(128)
gravity=0.5
image_xscale=3
image_yscale=3
image_angle=random(360)
image_speed=0
image_index=choose(0,1,2)
wait=100+random(200)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle-=hspeed*3
if y>limity and vspeed>0 {
gravity=0
speed=0
}

if wait>0 wait-=1 else {
if image_xscale>0 image_xscale-=0.1 else instance_destroy()
image_yscale=image_xscale
x+=-3+random(6)
y+=-3+random(6)
}
// --- end code ---
