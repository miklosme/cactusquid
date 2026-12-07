// object button (index 11)
// sprite: -1
// mask: -1
// parent: pointable
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.75+lengthdir_x(0.25,my_dir)
my_dir+=4
if image_index=1 image_blend=c_white else image_blend=my_color
// --- end code ---
