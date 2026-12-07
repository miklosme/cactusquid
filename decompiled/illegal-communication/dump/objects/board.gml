// object board (index 36)
// sprite: sprite20
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color else image_blend=c_lime
start=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(walker) exit 
if point_distance(x,y,walker.x,walker.y-53)<15 and start=0 start=1
if start=1 
{
with turret on=1 sound_play(pickup) start=2 with barrier on=0
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,0,image_blend,0.5+random(0.5))
if start=2 and instance_exists(walker)
{
solid=0
walker.mask_index=sprite22
persistent=1
speed=0
x=walker.x
y=walker.y-53
}
// --- end code ---
