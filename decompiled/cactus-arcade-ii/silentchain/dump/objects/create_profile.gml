// object create_profile (index 10)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
init_profile()
draw_x=0
draw_y=0
alpha=0
start=0
tv=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font1)
draw_set_color(c_white)
draw_set_halign(fa_center)
keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,16)
if start=1 
{
if alpha>0 alpha-=0.05 else room_goto_next()
}
if start=0
{
if alpha<1 alpha+=0.01
}
draw_set_alpha(alpha)
draw_set_color(c_dkgray)
draw_rectangle(0,201,640,217,0)
draw_set_color(c_white)
draw_text(320+draw_x,200+draw_y,"ENTER YOUR HANDLE:")
if global.name=""
{
if keyboard_string="" 
{
if tv>0 tv-=0.02
draw_set_color(make_color_hsv(0,0,tv*60))
draw_rectangle(0,219,640,235,0)
draw_set_color(c_ltgray)
} 
else 
{
if tv<1 tv+=0.05
draw_set_color(make_color_hsv(0,0,tv*60))
draw_rectangle(0,219,640,235,0)
draw_set_color(c_ltgray)
draw_text(320+draw_x,217+draw_y,keyboard_string)
}
}
else
{
if tv<1 tv+=0.02
draw_set_color(make_color_hsv(0,0,tv*60))
draw_rectangle(0,219,640,235,0)
draw_set_color(c_ltgray)
draw_text(320+draw_x,217+draw_y,global.name)
}
draw_set_alpha(1)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if global.name="" 
{
if string_length(keyboard_string)>=1 
{
global.name=keyboard_string 
my_file=file_text_open_write("profile")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
start=1
}
}
// --- end code ---
