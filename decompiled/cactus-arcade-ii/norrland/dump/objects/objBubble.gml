// object objBubble (index 28)
// sprite: sprBubble
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1-random(0.05)
vspeed=-random(1)
image_xscale=2+random(3)
image_yscale=image_xscale
image_blend=merge_color(c_teal,c_gray,0.5)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
