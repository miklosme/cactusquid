// object entername (index 10)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if file_exists("r4data")
{
my_file=file_text_open_read("r4data")
global.name=file_text_read_string(my_file)
file_text_readln(my_file)
global.highscore=file_text_read_real(my_file)
file_text_close(my_file)
keyboard_string=global.name
room_goto_next()
}
else
{
global.highscore=0
global.name=""
keyboard_string=""
}
last=0
start=0
alpha=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//if file_exists("r4data") room_goto_next()
draw_set_font(font1)
draw_set_color(c_yellow)
if string_length(keyboard_string)>16 keyboard_string=string_copy(keyboard_string,1,16)
keyboard_string=string_replace_all(keyboard_string,"#","")
keyboard_string=string_lettersdigits(keyboard_string)
draw_set_halign(fa_center)
if start=0 draw_text(320,180,"ENTER NAME:#"+string(keyboard_string)) else {draw_text(320,180,"ENTER NAME:#"+global.name) if alpha<1 alpha+=0.02 else room_goto_next()}
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(-1,-1,641,481,0)
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if start=1 exit
if string_length(keyboard_string)<3 exit
global.name=keyboard_string
my_file=file_text_open_write("r4data")
file_text_write_string(my_file,global.name)
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
start=1
// --- end code ---
