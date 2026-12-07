// object part (index 0)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
energie=3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>0 and round(random(3))=2
{
my_id=instance_create(x-10+random(20),y-10+random(20),hit)
my_id.image_blend=c64_red
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if speed>0
{
instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
