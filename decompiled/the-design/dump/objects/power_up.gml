// object power_up (index 16)
// sprite: sprite6
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_index=floor(random(3))
alpha=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if alpha<1 alpha+=0.1
// --- end code ---

// ===== EVENT: collision with obj_p (type=4, subtype=11) =====
// --- code action ---
if image_index=0
{
with obj_p threeshot=1000
instance_destroy()
}
if image_index=1
{
with obj_p electro=1000
instance_destroy()
}
if image_index=2
{
with obj_p lasershot=750
instance_destroy()
}
// --- end code ---
