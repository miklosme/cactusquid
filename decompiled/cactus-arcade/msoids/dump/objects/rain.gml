// object rain (index 17)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=0.025+random(0.05)
image_yscale=1+random(1)
vspeed=image_yscale*20
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_height instance_destroy()
// --- end code ---

// ===== EVENT: collision with block32 (type=4, subtype=16) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_paint_rectangle_c(0,1)
// --- end code ---
