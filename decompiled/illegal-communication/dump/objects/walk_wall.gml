// object walk_wall (index 33)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
if global.colors=1 image_blend=c_white else image_blend=global.color
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 image_alpha=0.5+random(0.5) else {image_alpha=0.25+random(0.25) solid=0}
if place_meeting(x,y,player) and image_alpha>0.5
{
with player instance_destroy()
}
// --- end code ---
