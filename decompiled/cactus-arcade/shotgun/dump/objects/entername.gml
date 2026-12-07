// object entername (index 30)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.nextlevel=0
if file_exists("c64.sgn")
{
my_file=file_text_open_read("c64.sgn")
global.name=file_text_read_string(my_file)
file_text_readln(my_file)
global.highscore=file_text_read_string(my_file)
global.highscore=real(global.highscore)
file_text_close(my_file)
keyboard_string=global.name
room_goto_next()
}
else
{
global.name=""
global.highscore=0
keyboard_string=""
}
last=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if file_exists("c64.sgn") room_goto_next()
draw_set_font(font1)
draw_set_color(c64_orange)
if string_length(keyboard_string)>15 keyboard_string=string_copy(keyboard_string,1,15)
keyboard_string=string_replace_all(keyboard_string,"#","")
keyboard_string=string_lettersdigits(keyboard_string)
if string_length(keyboard_string)=last nothing=1 else sound_play(type)
last=string_length(keyboard_string)
draw_text_transformed(160,180,"NINJA NAME: "+string(keyboard_string),2,4,0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if string_length(keyboard_string)<3 exit
global.name=keyboard_string
my_file=file_text_open_write("c64.sgn")
file_text_write_string(my_file,global.name)
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
screen_fade()
room_goto_next()
// --- end code ---
