// object objSun (index 5)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=6
image_yscale=4
repeat (10)
{
instance_create(random(room_width),y+random(100),objCloud)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(3))=2 image_blend=make_color_hsv(30+random(20),150,180-random(40))
// --- end code ---
