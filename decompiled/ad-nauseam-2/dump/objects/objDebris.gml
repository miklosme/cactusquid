// object objDebris (index 9)
// sprite: sprDebris
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_speed=0
image_index=random(6)
image_xscale=0.8+random(0.4) 
image_yscale=0.8+random(0.4)
if round(random(1)) sprite_index=sprDebris2
gravity=0.1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

if round(random(3))=2 
{
image_xscale=0.8+random(0.4) 
image_yscale=0.8+random(0.4)
}
image_angle+=hspeed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
