// object intro_letter (index 19)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=0
start=0
alarm[0]=120
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha<1 and start=0 alpha+=0.01
if alpha>0 and start=1 alpha-=0.01
draw_set_color(global.color)
draw_set_alpha(alpha/2+random(alpha/2))
draw_set_font(font0)
draw_text(x,y,my_letter)
draw_set_alpha(1)
// --- end code ---
