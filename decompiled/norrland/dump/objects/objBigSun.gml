// object objBigSun (index 7)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=10
image_yscale=8
repeat (10)
{
my_id=instance_create(random(room_width),y+random(100),objCloud)
my_id.image_blend=merge_color(background_color,c_white,0.2)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(3))=2 image_blend=make_color_hsv(30+random(20),150,180-random(40))
// --- end code ---
