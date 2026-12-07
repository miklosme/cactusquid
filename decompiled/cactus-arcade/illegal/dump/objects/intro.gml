// object intro (index 55)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.colors=0
global.color=c_lime
text="<INCOMING REPORT>     ##ERROR: PARAGRAPH 7896 LINE 14 - ILLEGAL COMMUNICATION     #ERROR ORIGIN: SECTION 8     #ERROR NO: 54E3A-2H4B4-178     #COUNTER ACTION: DEPLOY DEFENCE ORBS     ###PRESS ENTER TO INITIATE      #PRESS F1 TO ADJUST PERCEPTION      #PRESS F2 TO CALIBRATE ORBS"
start=0
letter=0
alarm[0]=60
alpha=1
next=0
letter_s=0
global.sensitivity=30
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
start=1
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
next=0
alpha=1
letter=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
if next=1 {if alpha>0 alpha-=0.01 else room=my_room}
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

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
// --- code action ---
next=1
my_room=room19
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
next=1
my_room=room20
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
next=1
my_room=room4
// --- end code ---
