// object objSemen (index 109)
// sprite: sprDrop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8+random(8)
image_yscale=image_xscale
image_speed=0
gravity=1
image_blend=c_ltgray
limit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if limit=1 exit
if gravity>0 {
if y+vspeed>240+12*16 {
gravity=0
speed=0
image_speed=0.3
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
