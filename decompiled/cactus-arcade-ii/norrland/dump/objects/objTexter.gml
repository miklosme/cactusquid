// object objTexter (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text=""
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(make_color_hsv(120+random(30),140,180))
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text_transformed(x,y,my_text,4,2,0)
// --- end code ---
