// object falling_man (index 13)
// sprite: fallingman_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
vspeed=4
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>360 and y<368
{
y=368
vspeed=0
sprite_index=fallen_man
image_index=0
image_speed=0
hspeed=-4
}
if y=368
{
if image_index<8 image_index+=0.2
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
