// object objContraBullet (index 35)
// sprite: sprContraBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_red
dir=0
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_red,c_orange,0.5+lengthdir_x(0.5,dir))
dir+=8
if y<view_yview[0] instance_destroy()
// --- end code ---

// ===== EVENT: other outside_view0 (type=7, subtype=40) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
