// object enemy (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if round(random(55))=1 and instance_exists(obj_p)
{
instance_create(x,y,power_up)
}
// --- end code ---
