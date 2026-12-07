// object numberdisplay (index 34)
// sprite: numberdisplay_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
check=1
value=-1
title=""
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,1,x,y)
draw_set_font(font1)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text(x+14,y+6,edit_enemy.current+1)
draw_text(x+14,y-6,title)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
// --- end code ---
