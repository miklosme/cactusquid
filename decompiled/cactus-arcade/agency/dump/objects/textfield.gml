// object textfield (index 10)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
my_text="MAMF - Mondo Agency Main Frame##User ID: AGENT-65386#Region: A424-B654-R124##All systems online!##New urgent message received!#Mission Pending!##Date: December Q321#Year: E241-223##Unauthorized access prohibited!#If you aren't part of Agency,#turn yourself in now!##PUNISHMENT: CAPITAL PUNISHMENT!"
letter=0
global.checkmail=0
global.initiating=0
global.gun=0
global.ysense=0.2
global.xsense=0.5
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_x+=0.1-random(0.2)
draw_y+=0.1-random(0.2)
if round(random(20))=1 draw_x=0
if round(random(20))=1 draw_y=0
draw_sprite_ext(sprite_index,image_index,x+draw_x,y+draw_y,image_xscale,image_yscale,draw_x,image_blend,image_alpha)
draw_set_font(font2)
draw_set_halign(fa_left)
draw_set_color(c_white)
draw_text_transformed(x+2+draw_x,y+2+draw_y,string_copy(my_text,1,letter),0.75,0.75,draw_x)
if global.start=0 exit
if letter<string_length(my_text) {test=string_copy(my_text,letter,1) if test=" " or test="#" nothing=1 else sound_play(textsnd) letter+=1} else {if global.initiating=1 global.start=2}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
end_game()
// --- end code ---
