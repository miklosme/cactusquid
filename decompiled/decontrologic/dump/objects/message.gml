// object message (index 4)
// sprite: bubble_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_white)
draw_sprite(sprite_index,image_index,x,y)
draw_set_font(font1)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text(x,y,my_text)
draw_set_valign(fa_top)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
instance_destroy()
// --- end code ---
