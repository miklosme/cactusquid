// object walker_door (index 53)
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
if instance_exists(walker)
{
if point_distance(walker.x,walker.y,x,y)<96 {if visible=1 {sound_play(open) visible=0}} else {if room=room16 {instance_destroy() instance_create(x,y,wall)} else visible=1}
}
else visible=1
image_alpha=0.5+random(0.5)
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if !instance_exists(walker)
{
with player instance_destroy()
}
// --- end code ---
