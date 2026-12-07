// object messager (index 10)
// sprite: bubblespr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
letter=0
start=0
y=420
image_xscale=2
image_yscale=2
x=16
image_speed=0
messages=0
current=0
font=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if start=0
{
if image_index<11 image_index+=0.5 else start=1
}
if start=2
{
if image_index>0 image_index-=0.5 else instance_destroy()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
if start=1
{
if letter<string_length(message[current]) {letter+=0.25 if frac(letter)=0 {if string_copy(message[current],letter,1)=" " do_nothing() else sound_play(textsnd)}}
if font=0 draw_set_font(font0) else draw_set_font(font1)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_color(c_sheldon)
draw_text_transformed(x+font*4,y+font*4-2,string_upper(string_copy(message[current],1,letter)),2,2,0)
draw_text_transformed(x+font*4,y+font*4+2,string_upper(string_copy(message[current],1,letter)),2,2,0)
draw_text_transformed(x+font*4-2,y+font*4,string_upper(string_copy(message[current],1,letter)),2,2,0)
draw_text_transformed(x+font*4+2,y+font*4,string_upper(string_copy(message[current],1,letter)),2,2,0)
draw_set_color(make_color_rgb(252,200,200))
draw_text_transformed(x+font*4,y+font*4,string_upper(string_copy(message[current],1,letter)),2,2,0)
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if start<1 exit
if letter>=string_length(message[current]) {if current<messages {current+=1 letter=0} else start=2} else letter=string_length(message[current])
// --- end code ---
