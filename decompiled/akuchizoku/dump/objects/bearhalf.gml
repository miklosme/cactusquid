// object bearhalf (index 98)
// sprite: bearsides_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
image_xscale=8
image_yscale=8
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
if x<-100 instance_destroy()
if y>740 instance_destroy()
// --- end code ---
