// object objContraRocket (index 36)
// sprite: sprRocket
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
alarm[0]=1+random(3)
add_dir=-2+random(4)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,objStep)
my_id.image_angle=image_angle+90
alarm[0]=1+random(3)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(10))=2 add_dir=-2+random(4)
direction+=add_dir
image_angle=direction
// --- end code ---

// ===== EVENT: other outside_view0 (type=7, subtype=40) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
