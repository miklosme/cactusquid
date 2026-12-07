// object lake (index 16)
// sprite: sprite13
// mask: -1
// parent: important
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(100)
hit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=-2+random(4)
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if hit=0
{
instance_create(680,420,Froogle)
hit=1
}
// --- end code ---
