// object playercutscene (index 27)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x=-200
image_blend=c64_orange
text=0
letter=0
/*line[0]="Ninja: Mr Accountant!"
line[1]="Accountant: Ninja, my friend!"
line[2]="Ninja: I trusted you!!"
line[3]="Accountant: ...So you know?"
line[4]="Ninja: A whispering eagle#told me!"
line[5]="Ninja: I couldn't believe#it was true!"
line[6]="Accountant: I'm sorry, Ninja.#It's just business..."
line[7]="Accountant: You shouldn't#take it so personal!"
line[8]="Ninja: You have crushed my#spirit!"
line[9]="Ninja: And taken my money!"
line[10]="Accountant: ..."
line[11]="Ninja: Give it back! Or#else..."
line[12]="Accountant: Or else what?"
line[13]="Accountant: I don't respond#well to threats!"
line[14]="Ninja: Or else my fury will#be angered!"
line[15]="Accountant: I'd like to see#you try something..."
line[16]="Accountant: ...Without your#weapons!"
line[17]="Ninja: You leave me no#choice..."
line[18]="Ninja: ...But to go get my#weapons!!"
line[19]="Ninja: Stay here, I'll be#back soon!"
line[20]="Accountant: I'm sorry, Ninja.#But I can't do that."
line[21]="Accountant: I'm heading to#the fortress I bought..."
line[22]="Accountant: ...With your#money!"
line[23]="Ninja: Grrr!! That makes my#spirit so angry!"
line[24]="Ninja: You'll pay for this...#With blood!!"*/
line[0]="Ninja: You!! This struggle is#philosophical!"
line[1]="Accountant: I know!"
line[2]="Ninja: Protect better!?"
line[3]="Accountant: ...So you know?"
line[4]="Ninja: This time is going to#be different!"
line[5]="Ninja: I have always existed#to train responsibly!"
line[6]="Accountant: I'm sorry, Ninja.#It's just business..."
line[7]="Accountant: You shouldn't#take it so personal!"
line[8]="Ninja: Hold us together!"
line[9]="Ninja: And take my money!"
line[10]="Accountant: ..."
line[11]="Ninja: Give it back! Or#else..."
line[12]="Accountant: Or else what?"
line[13]="Accountant: I don't respond#well to threats!"
line[14]="Ninja: Or else  the criminal#act is about to occur!"
line[15]="Accountant: I'd like to see#you try something..."
line[16]="Accountant: ...Without your#weapons!"
line[17]="Ninja: You leave me no#choice..."
line[18]="Ninja: ...But to go get my#weapons!!"
line[19]="Ninja: Stay here, I'll be#back soon!"
line[20]="Accountant: I'm sorry, Ninja.#But I can't do that."
line[21]="Accountant: I am already in#my fortress..."
line[22]="Accountant: ...With your#money!"
line[23]="Ninja: Grrr!! That makes#the law spirit so angry!"
line[24]="Ninja: You'll pay for this...#With blood!!"
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<200 {x+=4 image_index+=0.25} else {image_index=6}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
if x<200 exit
if letter<string_length(string(line[text])) {letter+=0.25 if frac(letter)=0 sound_play(type)}
draw_set_font(font1)
draw_set_color(c64_red)
draw_rectangle(124,312,640-124,422,0)
draw_set_color(c64_orange)
draw_rectangle(128,316,640-128,418,1)
draw_rectangle(129,317,640-129,415,1)
draw_rectangle(128,318,640-128,416,1)
draw_rectangle(128,319,640-128,417,1)
draw_text_transformed(140,332,string_copy(string_upper(line[text]),1,floor(letter)),2,4,0)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
global.nextlevel=1  screen_fade() room_goto_next()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if letter<string_length(string(line[text])) letter=string_length(string(line[text])) else {letter=0 if text<24 text+=1 else {global.nextlevel=1 screen_fade() room_goto_next()}}
// --- end code ---
