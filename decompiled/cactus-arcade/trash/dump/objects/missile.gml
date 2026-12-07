// object missile (index 26)
// sprite: sprite16
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2+random(1)
image_yscale=2+random(1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
motion_add(90,0.2)
if speed=8 speed=8
image_angle=direction
image_index=random(8)
instance_create(x,y,smoke2)
image_alpha=0.7+random(0.3)
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=11) =====
// --- code action ---
with other {explode() instance_destroy()}
explode()
gameplay.time+=10
instance_destroy()
repeat (10)
{
instance_create(x-25+random(50),y-25+random(50),smoke2)
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<0 instance_destroy()
// --- end code ---
