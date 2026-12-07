// object laser (index 37)
// sprite: sprite27
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
image_yscale=2
image_xscale=15
image_angle=player.image_angle
alarm[0]=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
nothing=1
// --- end code ---

// ===== EVENT: collision with hitable (type=4, subtype=36) =====
// --- code action ---
my_id=instance_create(other.x-20+random(40),other.y-20+random(40),blood)
my_id.image_blend=make_color_hsv(random(30),random(255),255)
// --- end code ---
