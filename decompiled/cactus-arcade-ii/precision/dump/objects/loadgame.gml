// object loadgame (index 16)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.name=""
keyboard_string=""
if file_exists("pprofile")
{
my_file=file_text_open_read("pprofile")
global.name=file_text_read_string(my_file)
global.name=string_copy(global.name,1,15)
file_text_close(my_file)
}

if !file_exists("ptimes")
{
my_file=file_text_open_write("ptimes")
file_text_write_string(my_file,"99999999")
global.besttime=99999999
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("ptimes")
global.besttime=file_text_read_real(my_file)
file_text_close(my_file)
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if global.name=""
{

keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,12)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font1)
draw_set_color(c_white)
draw_text_color(200,80,"ENTER NAME:",c_ltgray,c_ltgray,c_gray,c_gray,1)
draw_text_color(200,110,keyboard_string,c_ltgray,c_ltgray,c_olive,c_olive,1)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
exit
}
else room_goto_next()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if global.name="" 
{
if string_length(keyboard_string)>=3 
{
global.name=keyboard_string 
my_file=file_text_open_write("pprofile")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
}
draw_set_alpha(1/300)
draw_set_color(c_black)
repeat (300)
{
draw_rectangle(view_xview[0],0,view_xview[0]+400,200,0)
screen_refresh()
sleep(3)
}
sleep(400)
room_goto_next()
exit
}
// --- end code ---
