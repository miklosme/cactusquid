// object bullet2 (index 14)
// sprite: sprite15
// mask: -1
// parent: bullet
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
x=round(x/8)*8
vspeed=-16
image_speed=0.25
start_x=x
my_dir=90
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y<-32 instance_destroy()
x=start_x+lengthdir_x(32,my_dir)
move_snap(8,8)
my_dir+=change
// --- end code ---
