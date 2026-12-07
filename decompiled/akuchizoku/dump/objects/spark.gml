// object spark (index 108)
// sprite: dot
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.1
gravity_direction=270
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if speed>4 speed-=0.2 else instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_line_scale(x,y,xprevious,yprevious,make_color_hsv(30+random(20),random(255),255),1)
// --- end code ---
