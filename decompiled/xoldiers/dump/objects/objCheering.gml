// object objCheering (index 28)
// sprite: sprPlayerCheer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=10-random(20)
image_blend=c_black
image_xscale=5+random(8)
image_yscale=image_xscale
my_dir=0
image_speed=0.1
image_index=random(1)
while place_meeting(x,y,objHead) or place_meeting(x,y,objCheering) {x=100+random(440) y=50+random(220)}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if my_dir<360 my_dir+=1.7 else {instance_destroy() instance_create(100+random(440),50+random(220),object_index)}
color=round(3-lengthdir_x(3,my_dir))
if color=0 image_blend=c_black
if color=1 image_blend=c_dkgray
if color>2 image_blend=c_olive
// --- end code ---
