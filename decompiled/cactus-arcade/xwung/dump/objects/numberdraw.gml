// object numberdraw (index 9)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
scale=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_yellow)
draw_set_font(font0)
if scale<1 scale+=0.05 else {if image_alpha>0 image_alpha-=0.05 else instance_destroy()}
draw_text_transformed_color(x,y,string(number)+"x",scale,scale,0,c_yellow,c_yellow,c_yellow,c_yellow,image_alpha)
// --- end code ---
