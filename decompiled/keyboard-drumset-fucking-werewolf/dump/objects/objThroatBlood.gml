// object objThroatBlood (index 75)
// sprite: sprBlood
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_angle=random(360)
gravity=0.3
dir_add=-8+random(16)
friction=0.1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=dir_add
// --- end code ---

// ===== EVENT: collision with objGround (type=4, subtype=52) =====
// --- code action ---
repeat (3) {
my_id=instance_create(x,y+48,objSmoke)
my_id.direction=random(360)
my_id.image_angle=my_id.direction
my_id.speed=random(3)
my_id.image_blend=merge_color(c_maroon,c_red,random(1))
my_id.image_xscale=3
my_id.image_yscale=3
my_id.image_speed=0.2
}
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
