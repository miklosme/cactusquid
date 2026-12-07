// object setup_profile (index 15)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !file_exists('profile.bh')
{
keyboard_string =''
}
else
{
my_file=file_text_open_read('profile.bh')
global.playername=file_text_read_string(my_file)
file_text_close(my_file)
instance_create(x,y,gameplay)
instance_destroy()
}
blink=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if blink<30 blink+=1 else blink=0
draw_set_color(c_white)
draw_set_halign(fa_left)
if string_length(keyboard_string)>14 keyboard_string=string_copy(keyboard_string,0,14)
draw_set_font(font0)
draw_text(300,276,'CREATE NEW PROFILE')
draw_set_color(c_gray)
draw_set_font(font1)
if blink<15 draw_text(300,296,'ENTER YOUR NAME: '+string_upper(keyboard_string) +'|') else draw_text(300,296,'ENTER YOUR NAME: '+string_upper(keyboard_string))
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if string_length(keyboard_string)>1
{
my_file=file_text_open_write('profile.bh')
file_text_write_string(my_file,keyboard_string)
file_text_close(my_file)
global.playername=keyboard_string
instance_create(x,y,gameplay)
instance_destroy()
}
// --- end code ---

// ===== EVENT: keypress backspace (type=9, subtype=8) =====
// --- code action ---
if string_length(keyboard_string)>0 keyboard_string=string_copy(keyboard_string,0,string_length(keyboard_string))
// --- end code ---
