// object enemy_laser (index 176)
// sprite: enlaser
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=20
image_yscale=4
image_speed=0.25
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(master)
{
x=master.x-48
y=master.y+4
}
sprite_index=enlaser
draw_sprite_snap()
image_xscale=4
sprite_index=enbuildspr
draw_sprite_snap()
sprite_index=enlaser
image_xscale=20
// --- end code ---
