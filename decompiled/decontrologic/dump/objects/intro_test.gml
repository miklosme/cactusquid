// object intro_test (index 0)
// sprite: test_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x=160 y=120
text[0]="Welcome to DECONTROLOGIC!"
text[1]="This program will evaluate and test#the depth of your perception"
text[2]="If you had psychic abillities,#would you kill this man?"
text[3]="Do you think your name suits you?"
text[4]="This is a puzzle,#can you solve it?"
text[5]="Can you see the spot that#is different from the rest?"
text[6]="Do you think you could guess#the content of this object?"
text[7]="If you think really hard,#does this make any sense?"
text[8]="Thanks you for participating,#you have passed the first test"
text[9]="Your score was "+string(floor(random(100)))+" of 100"
text[10]="You are now ready to begin##Press ENTER to exit"
select=0
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_color(c_lime)
draw_set_font(font0)
draw_text(160,32,text[image_index])
draw_sprite(sprite_index,image_index,x,y)
if image_index<2 or image_index>7 exit
draw_set_halign(fa_left)
draw_text(120,200,"YES")
if select=0 draw_rectangle(118,198,148,216,1) else draw_rectangle(178,198,208,216,1)
draw_text(180,200,"NO")
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
select=1
sound_play(beep)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
select=0
sound_play(beep)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if image_index<10 image_index+=1 else room=start_room
sound_play(next)
// --- end code ---
