// object outro (index 56)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
text="<INCOMING UPDATE>     ##ERROR NO: 54E3A-2H4B4-178     #MESSAGE: ILLEGAL COMMUNICATION SUCCESSFULLY CONTAINED          #####<THE END>     #<GAME BY CACTUS>     #<MUSIC BY GHIDORAH>     #<THANKS TO GMG, GMClans AND POPPENKAST>     #<http://www.cactus-soft.co.nr/>"
start=0
letter=0
alarm[0]=60
alpha=1
next=0
letter_s=0
volume=355
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
next=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if volume>0 volume-=1 
jbfmod_set_master_volume(volume)
draw_set_font(font0)
if next=1 {if alpha>0 alpha-=0.01 else room_goto_next()}
draw_set_alpha(0.5*alpha+random(0.5)*alpha)
if global.colors=1 draw_set_color(c_white) else draw_set_color(global.color)
if start=1
{
if round(letter)>letter_s {test=string_copy(text,floor(letter),1) letter_s+=1 if test=" " or test="#" nothing=1 else sound_play(type)}
if letter<string_length(text) letter+=0.15
show_message=string_copy(text,1,floor(letter))
draw_text(x,y,show_message)
}
// --- end code ---
