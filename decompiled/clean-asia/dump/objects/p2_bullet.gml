// object p2_bullet (index 66)
// sprite: bullet_sprite
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_blend=c_yellow
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index<2 image_angle=0
image_alpha=0.75+random(0.25)
image_blend=make_color_hsv(48-random(10),100+random(155),255)
// --- end code ---

// ===== EVENT: collision with piece (type=4, subtype=5) =====
// --- code action ---
other.flash=1
if other.energie-energie<0 {with other instance_destroy()} else other.energie-=energie
instance_destroy()
my_id=instance_create(x,y,blow)
my_id.image_blend=image_blend
repeat (3)
{
my_id=instance_create(x,y,spark)
my_id.h=color_get_hue(image_blend)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
