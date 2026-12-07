// object checkbutton (index 32)
// sprite: checkbutton_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
deselectable=1
select=0
title=""
my_string="nothing"
start_x=x
start_y=y
value=1
start=1
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
if display_mouse_get_x()>start_x-2 and display_mouse_get_x()<start_x+12 and display_mouse_get_y()-70>start_y and display_mouse_get_y()-70<start_y+12
{
global.my_id=id
global.my_string=my_string
with checkbutton
{
if my_string=global.my_string {if id=global.my_id nothing=1 else select=0}
}

if deselectable=1 
{
if select=0 {select=1 if edit_enemy.current>-1 execute_string("edit_enemy."+my_string+"=value") exit}
if select=1 {select=0 if edit_enemy.current>-1 execute_string("edit_enemy."+my_string+"=0") exit}
}
else {select=1 if edit_enemy.current>-1 execute_string("edit_enemy."+my_string+"=value")}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if start=1
{
if edit_enemy.current>-1 execute_string("if edit_enemy."+my_string+"=value select=1 else select=0")
start=0
}
draw_sprite(sprite_index,1+select,x,y)
draw_set_font(font1)
draw_set_color(c_white)
draw_text(x+16,y+1,title)
if display_mouse_get_x()>start_x-2 and display_mouse_get_x()<start_x+12 and display_mouse_get_y()-70>start_y and display_mouse_get_y()-70<start_y+12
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
