// object fader (index 62)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
next=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0 and next=0 alpha-=0.01
if next=1 {if alpha<1 alpha+=0.01 else room=room17}
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
next=1
// --- end code ---
