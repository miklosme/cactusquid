// object locked_walk_door (index 54)
// sprite: sprite1
// mask: -1
// parent: wall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(ball) and !instance_exists(water)
{
instance_destroy()
instance_create(x,y,walker_door)
}
image_alpha=0.5+random(0.5)
// --- end code ---
