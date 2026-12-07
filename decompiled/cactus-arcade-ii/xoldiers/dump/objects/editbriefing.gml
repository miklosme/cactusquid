// object editbriefing (index 34)
// sprite: sprGeneral
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
image_speed=0.1
image_blend=c_olive
set_automatic_draw(1)
view_angle[0]=10
image_angle=-10
draw_set_halign(fa_left)
draw_set_valign(fa_top)
keyboard_string=""
my_string=""
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if string_count("#",keyboard_string)<5 {my_string=string_upper(keyboard_string) prev=my_string} else keyboard_string=prev
draw_my_sprite()
draw_set_color(c_green)
draw_rectangle(x-400,y+32.5,x+400,y+123.5,0)
draw_set_color(c_maroon)
draw_rectangle(x-400,y+32,x+400,y+124,0)
draw_set_color(c_ltgray)
draw_set_font(font0)
draw_text(x-150,y+36,my_string)
draw_text_transformed(320,300,"PRESS F1 TO SAVE AND CONTINUE",1,1,-view_angle[0])
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if string_length(my_string)>0 {global.introtalk=string_replace_all(my_string," ","%20") global.introtalk=string_replace_all(global.introtalk,"#","%23") fade_screen() {view_angle[0]=0 instance_create(x,y,leveleditor) instance_destroy()}}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
fade_screen()
room=rmMenu
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
keyboard_string=string_insert("#",keyboard_string,string_length(keyboard_string)+1)
// --- end code ---
