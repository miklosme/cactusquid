// object button (index 33)
// sprite: button_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=0
my_string=""
image_speed=0
title=""
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if display_mouse_get_x()>x and display_mouse_get_x()<x+48 and display_mouse_get_y()-70>=y and display_mouse_get_y()-70<=y+15
{
execute_string(my_string)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,1,x,y)
draw_set_font(font1)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text(x+24,y+6,title)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
if display_mouse_get_x()>x and display_mouse_get_x()<x+48 and display_mouse_get_y()-70>=y and display_mouse_get_y()-70<=y+15
{
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font2)
draw_set_color(c_black)
draw_text(320,47,help)
draw_text(320,49,help)
draw_text(321,48,help)
draw_text(319,48,help)
draw_set_color(c_white)
draw_text(320,48,help)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
}
// --- end code ---
