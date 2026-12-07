// object meter (index 31)
// sprite: meter_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
select=0
scale=1
my_string="nothing"
start_x=x
start_y=y
image_speed=0
add=0
title=""
check=0
reload=0
draw_string=""
secondary=0
my_string2="nothing"
roundval=0
// --- end code ---

// ===== EVENT: mouse global_left_released (type=6, subtype=56) =====
// --- code action ---
select=0
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
if display_mouse_get_x()>start_x-1 and display_mouse_get_x()<start_x+101 and display_mouse_get_y()-70>start_y-6 and display_mouse_get_y()-70<start_y+6
{
with meter
{
select=0
}
select=1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if draw_string="" draw_string=title
if reload=0 check=0
if reload>0 reload-=1 else reload=60
if select=1
{
get_check=check
check=0
x=display_mouse_get_x()
if x<start_x x=start_x if x>start_x+100 x=start_x+100
if edit_enemy.current>-1 
{
if check=0 
{
if roundval=0
{
execute_string("edit_enemy."+my_string+"=(add+x-start_x)*scale")
if secondary=1 execute_string("edit_enemy."+my_string2+"=(add+x-start_x)*scale")
}
else
{
execute_string("edit_enemy."+my_string+"=round((add+x-start_x)*scale)")
if secondary=1 execute_string("edit_enemy."+my_string2+"=round((add+x-start_x)*scale)")
}
}
}
check=get_check
}
else 
{
if edit_enemy.current>-1 
{
if check=0 
{
if my_string="nothing" nothing=1 else execute_string("x=start_x-add+edit_enemy."+my_string+"*(1/scale)")
}
}
}
draw_sprite(sprite_index,1,start_x,start_y)
draw_sprite(sprite_index,0,x,y)
draw_set_font(font1)
draw_set_color(c_white)
if edit_enemy.current>-1 {if check=0 {draw_string=title+": " execute_string("draw_string+=string(round(edit_enemy."+my_string+"))")}} else draw_string=title+": 0" 
draw_text(start_x,start_y-15,draw_string)
check=1

if display_mouse_get_x()>start_x-1 and display_mouse_get_x()<start_x+101 and display_mouse_get_y()-70>start_y-6 and display_mouse_get_y()-70<start_y+6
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
