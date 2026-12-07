// object intro (index 35)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
line[0]="Welcome to Mondo Medicals!"
line[1]="You have applied for research!"
line[2]="You will help us help you!"
line[3]="Help to find the cure for cancer!"
line[4]="First we need verify you!"
line[5]="A test will perform for this!"
line[6]="We hold no response for your safety!"
line[7]="If you want to stop now..."
line[8]="Press ESCAPE to exits!"
line[9]="So, you are still here!"
line[10]="That is good!"
line[11]="Phase one of test will begin soon!"
line[12]="Please follow the instruction!"
line[13]="Good luck, sir!"
letter=0
my_line=0
draw_x=0
draw_y=0
alpha=-1
texture_set_interpolation(1)
sound_loop(buzz)
global.my_room=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x+draw_x,y+draw_y,1,1,2,image_blend,alpha)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if my_line<14
{
if alpha<1 {alpha+=0.02 exit}
if letter<string_length(line[my_line]) {image_speed=0.2 letter+=0.5 if frac(letter)=0 sound_play(tick)} else image_speed=0
my_string=string_copy(line[my_line],1,floor(letter))
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(c_white)
draw_text_transformed(160+draw_y,60+draw_x,my_string,1,1,-1)
}
else {if alpha>0 alpha-=0.01 else {room_goto_next()}}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if my_line>=14 exit
if letter=string_length(line[my_line]) {my_line+=1 letter=0}
// --- end code ---
