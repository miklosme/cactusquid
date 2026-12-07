// object objBloodDrop (index 55)
// sprite: sprDrop
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3+random(4)
image_yscale=image_xscale
image_speed=0
gravity=0.6
image_blend=c_red
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gravity>0 {
if !place_free(x,y) {
gravity=0
move_outside_solid(direction-180,speed*2)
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
