// object smaller_explosion (index 87)
// sprite: sprite76
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
image_blend=make_color_hsv(25+random(30),255,200+random(55))
image_angle=random(360)
image_xscale=0.6+random(0.2)
image_yscale=image_xscale-random(0.1)
alarm[0]=5
length=80
repeat (10)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=5+random(7)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(25+random(30),100+random(155),255)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
