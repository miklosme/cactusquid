// object objDormantPlayer (index 11)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_yscale=0
start=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=0
{
if image_yscale<1 image_yscale+=0.02 else start=1
}
// --- end code ---
