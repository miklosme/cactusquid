// object objLoad (index 16)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---

bgm_Init()
global.song=bgm_LoadMod("TRIBEOF.XM")
bgm_Play(global.song,1)
sleep(100)

global.name=""
keyboard_string=""
if file_exists("kryzta.profile")
{
my_file=file_text_open_read("kryzta.profile")
global.name=file_text_read_string(my_file)
global.name=string_copy(global.name,1,15)
file_text_close(my_file)
}

if !file_exists("kryzta.score")
{
my_file=file_text_open_write("kryzta.score")
file_text_write_string(my_file,"0")
global.highscore=0
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("kryzta.score")
global.highscore=file_text_read_real(my_file)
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
draw_set_font(font0)
draw_set_color(merge_color(c_red,c_white,0.9+random(0.1)))
draw_set_alpha((0.5+random(0.2)))
draw_text(400,200," ENTER NAME:# "+keyboard_string)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
draw_set_alpha(0.5+random(0.2))
draw_rectangle(0,0,room_width-1,room_height-1,1)
draw_line(0,20,room_width,20)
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
my_file=file_text_open_write("kryzta.profile")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
}
room_goto_next()
exit
}
// --- end code ---
