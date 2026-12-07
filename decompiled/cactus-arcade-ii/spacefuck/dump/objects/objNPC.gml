// object objNPC (index 20)
// sprite: sprHuman
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
talk=0
// --- end code ---

// ===== EVENT: collision with objSpaceMan (type=4, subtype=1) =====
// --- code action ---
if talk=0
{
talk=1
room=Story
}
// --- end code ---
