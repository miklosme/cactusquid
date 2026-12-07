// object textfield (index 38)
// sprite: textfield_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
select=0
my_string="nothing"
image_speed=0
title=""
check=0
reload=0
draw_string=""
secondary=0
my_string2="nothing"
roundval=0
value=""
draw_thing=1
insert=0
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
select=0
if display_mouse_get_x()>x-1 and display_mouse_get_x()<x+100 and display_mouse_get_y()-70>y and display_mouse_get_y()-70<y+15
{
select=1
keyboard_string=""
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if draw_thing>0 draw_thing-=0.01 else draw_thing=1
if select=1 
{
if string_length(keyboard_string)>0 
{
insert=1
string_replace_all(keyboard_string,"#","")
keyboard_string=string_copy(keyboard_string,1,16)
value=keyboard_string execute_string("edit_enemy."+my_string+"=value")
}
else {value="" if insert=1 {insert=0 execute_string("edit_enemy."+my_string+"=value")}}
}
if check=0
{
check=1
execute_string("value=edit_enemy.name")
}

draw_sprite(sprite_index,1,x,y)
draw_set_font(font1)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
draw_set_color(c_white)
draw_text(x,y-11,title)
if draw_thing>0.5 and select=1 draw_text(x+3,y+3,value+"|") else draw_text(x+3,y+3,value)

check=1

if display_mouse_get_x()>x-1 and display_mouse_get_x()<x+100 and display_mouse_get_y()-70>y and display_mouse_get_y()-70<y+16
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
