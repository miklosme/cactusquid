// object object65 (index 65)
// sprite: tree_person
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.25
image_blend=c_aqua
hspeed=-2
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=tree_start image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if sprite_index=tree_person
{
if x<=400 {sprite_index=tree_start image_index=1 hspeed=0}
}
draw_sprite_snap()
// --- end code ---
