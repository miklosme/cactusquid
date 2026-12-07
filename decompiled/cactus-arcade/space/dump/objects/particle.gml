// object particle (index 4)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
move_snap(8,8)
alpha_speed=1
image_alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if alpha_speed>0 alpha_speed-=0.1 else instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
