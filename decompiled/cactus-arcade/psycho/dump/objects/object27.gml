// object object27 (index 27)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
h=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if h<255 h+=1 else h=1
draw_set_font(font0)
draw_set_color(make_color_hsv(h,255,255))
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(320,220,"THE END##GAME BY CACTUS#MUSIC BY ZABUTOM#SPLASH BY COW",2,2,0)
// --- end code ---
