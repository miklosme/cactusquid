// object combodraw (index 24)
// sprite: sprite7
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=-1
alpha=2
// --- end code ---

// ===== EVENT: collision with combodraw (type=4, subtype=24) =====
// --- code action ---
if other.id>id instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(alpha)
draw_set_font(font2)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text(x+1,y,value)
draw_text(x-1,y,value)
draw_text(x,y+1,value)
draw_text(x,y-1,value)
draw_set_color(c_white)
draw_text(x,y,value)
draw_set_font(font0)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_alpha(1)
if alpha>0 alpha-=0.01 else instance_destroy()
// --- end code ---
