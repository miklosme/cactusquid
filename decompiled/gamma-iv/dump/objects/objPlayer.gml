// object objPlayer (index 0)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
startx=x
starty=y
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPickUp) instance_destroy()
// --- end code ---

// ===== EVENT: collision with objSlippery (type=4, subtype=12) =====
// --- code action ---
x+=hspeed*2
y+=vspeed*2
// --- end code ---

// ===== EVENT: collision with objDangerous (type=4, subtype=10) =====
// --- code action ---
with objPlayer {
i=0
repeat (8) {
my_id=instance_create(x,y,objDebris)
my_id.direction=i*45+22.5
my_id.image_angle=i*45+22.5
my_id.speed=4
i+=1
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: collision with objPickUp (type=4, subtype=3) =====
// --- code action ---
with other {
instance_destroy()
i=0 repeat (16) {
my_id=instance_create(x,y,objDebris)
my_id.image_angle=i*(360/16)
my_id.direction=my_id.image_angle
my_id.image_xscale=8
my_id.speed=8
i+=1
}
}
// --- end code ---

// ===== EVENT: other intersect_boundary (type=7, subtype=1) =====
// --- code action ---
with objPlayer {
i=0
repeat (8) {
my_id=instance_create(x,y,objDebris)
my_id.direction=i*45+22.5
my_id.image_angle=i*45+22.5
my_id.speed=4
i+=1
}
instance_destroy()
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
direction-=90
// --- end code ---
