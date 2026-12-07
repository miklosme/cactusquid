// object slice (index 36)
// sprite: file_slice
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
title=""
mode=0
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if display_mouse_get_x()>=x+10 and display_mouse_get_x()<=x+80 and display_mouse_get_y()-70>=y and display_mouse_get_y()-70<=y+20
{
editor.previous=editor.mode
editor.mode=mode
with editor
{
with meter instance_destroy()
with checkbutton instance_destroy()
with selectbutton instance_destroy()
with numberdisplay instance_destroy()
with button instance_destroy()
with textfield instance_destroy()

if mode=0 create_mode_model()
if mode=1 create_mode_model2()
if mode=2 create_mode_bullet()
if mode=3 create_mode_bullet2()
if mode=4 create_mode_move()
if mode=5 create_mode_saveload()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if editor.mode=mode draw_sprite_ext(sprite_index,0,x,y,1,1,0,c_white,0.15) else draw_sprite_ext(sprite_index,1,x,y,1,1,0,c_white,0.15)
draw_set_font(font1)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text(x+45,y+8,title)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
// --- end code ---
