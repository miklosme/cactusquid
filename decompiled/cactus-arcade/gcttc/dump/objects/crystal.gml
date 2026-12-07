// object crystal (index 3)
// sprite: sprite3
// mask: -1
// parent: pointable
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_white
my_dir=0
image_xscale=4
image_yscale=4
image_speed=0.25
start_y=y
my_text="IT'S THE COLOR CRYSTAL"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=lengthdir_x(45,my_dir)
my_dir+=2
y=start_y+lengthdir_y(5,my_dir)
// --- end code ---
