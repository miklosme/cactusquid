// object armed_door (index 7)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
if point_distance(player.x,player.y,x,y)<96 and player.armed>0 {if visible=1 {sound_play(open) visible=0}} else visible=1
}
image_alpha=0.5+random(0.5)
// --- end code ---
