// object objGameStart (index 42)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.name=""
keyboard_string=""
if file_exists("profile")
{
my_file=file_text_open_read("profile")
global.name=file_text_read_string(my_file)
global.name=string_copy(global.name,1,12)
file_text_close(my_file)
}

if !file_exists("times")
{
my_file=file_text_open_write("times")
file_text_write_string(my_file,"99999999")
global.besttime=99999999
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("times")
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
draw_set_font(font0)
draw_set_color(c_ltgray)
draw_text(320,170,"WARNING: EXPLICIT CONTENT!")
draw_set_font(font1)
draw_set_color(c_white)
draw_text(320,200,"ENTER NAME: "+keyboard_string)
draw_set_color(c_ltgray)
draw_text(320,230,"GAME: cactus / MUSIC: goto80")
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
my_file=file_text_open_write("profile")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
}
room_goto_next()
exit
}
// --- end code ---
