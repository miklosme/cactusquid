// object objCenterShot (index 10)
// sprite: sprCenterSpr
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15
image_angle=random(360)
energie=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(2))=0
{
my_id=instance_create(x-20+random(40),y-20+random(40),objCenterTrail)
my_id.color1=color2
my_id.color2=color2
}
image_angle+=hspeed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
