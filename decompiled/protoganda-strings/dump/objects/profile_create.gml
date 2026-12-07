// object profile_create (index 39)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
init_profile()
draw_x=0
draw_y=0
alpha=1
start=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font4)
draw_set_color(c_white)
keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,16)
if start=1 
{
if alpha>0 alpha-=0.01 else room_goto_next()
}
draw_set_alpha((0.8+random(0.1))*alpha)
draw_text(150+draw_x,100+draw_y,"PLEASE ENTER YOUR NAME:")
if global.name=""
{
draw_text(150+draw_x,125+draw_y,keyboard_string)
}
else
{
draw_text(150+draw_x,125+draw_y,global.name)
}
draw_set_alpha(1)
draw_set_blend_mode(bm_subtract)
repeat (floor(random(32))) draw_sprite_ext(sprite2,random(13),random(640),random(340),0.25+random(0.5),0.25+random(0.5),random(360),make_color_hsv(0,0,random(100)),1)
draw_circle_color(320,170,400+random(5),c_black,make_color_hsv(0,0,80+random(8)),0)
draw_set_blend_mode(bm_normal)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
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
