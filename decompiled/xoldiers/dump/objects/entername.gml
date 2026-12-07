// object entername (index 29)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.start=0
global.nextlevel=0
global.lastscore=0
global.gamescore=0
global.ex[0]=exp1
global.ex[1]=exp2
global.ex[2]=exp3
global.ex[3]=exp4
global.ex[4]=exp5
if file_exists("xoldiers.dat")
{
my_file=file_text_open_read("xoldiers.dat")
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
if file_exists("xoldiers.dat") room_goto_next()
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(c_orange)
if string_length(keyboard_string)>15 keyboard_string=string_copy(keyboard_string,1,15)
keyboard_string=string_replace_all(keyboard_string,"#","")
keyboard_string=string_lettersdigits(keyboard_string)
draw_text_transformed(320,120,"ENTER XOLDIER NAME:#"+string_upper(keyboard_string),1,1,0)
draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if string_length(keyboard_string)<3 exit
global.name=keyboard_string
my_file=file_text_open_write("xoldiers.dat")
file_text_write_string(my_file,global.name)
file_text_writeln(my_file)
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
fade_screen()
room_goto_next()
// --- end code ---
