// object bomb (index 35)
// sprite: sprite38
// mask: -1
// parent: bullet
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.25
image_xscale=8
image_yscale=8
move_snap(8,8)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed=0
{
vspeed=-16
}
if y<0 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
