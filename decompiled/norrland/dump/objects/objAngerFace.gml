// object objAngerFace (index 9)
// sprite: sprAngerFaceNoHands
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
subtext[0]="CAN I ASK YOU EIGHT QUESTIONS?"
subtext[1]="ARE YOU A FAG?!"
subtext[2]="DO YOU WANT ME TO FUCK YOU?!"
subtext[3]="ARE YOU STUPID?!"
subtext[4]="ARE YOU WORTHLESS?!"
subtext[5]="IS YOUR LIFE MEANINGLESS?!"
subtext[6]="IS YOUR MOTHER A WHORE?!"
subtext[7]="DO YOU HATE YOURSELF?!"
subtext[8]="DO YOU WANT TO DIE?!"
subtext[9]="YOU DISGUST ME!"

question[0]="KAN JAG FRÅGA DIG ÅTTA FRÅGOR?"
question[1]="ÄR DU BÖG?!"
question[2]="SKA JAG KNULLA DIG?!"
question[3]="ÄR DU DUM I HUVET?!"
question[4]="ÄR DU VÄRDELÖS?!"
question[5]="ÄR DITT LIVE MENINGSLÖST?!"
question[6]="ÄR DIN MAMMA EN HORA?!"
question[7]="HATAR DU DIG SJÄLV?!"
question[8]="VILL DU DÖ?!"

keyboard_string=""
image_speed=0.5
alarm[0]=60
my_question=0
image_xscale=15
image_yscale=10
my_y=320
sound_loop(sndTalk)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0
image_index=0
sound_stop(sndTalk)
sound_stop(sndYell)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if my_question=0 {
sprite_index=sprAngerFaceNoHands
image_blend=c_orange
background_color=c_black
} else {
sprite_index=sprAngerFace
if round(random(4))=2 and image_speed>0 background_color=merge_color(c_red,c_yellow,random(1)) else background_color=c_yellow
image_blend=c_red
if image_speed>0 {
x=512-16+random(32)
y=192-8+random(16)
} else {
x=512
y=192
}
}
if my_y>0 y=192-my_y
draw_snap()
if background_color=c_black draw_set_color(make_color_hsv(0,50,80)) else draw_set_color(c_black)
draw_set_font(font0)
draw_set_halign(fa_center)
if my_question<9 draw_text_transformed(508,192+160+my_y,question[my_question]+"#>"+string_upper(keyboard_string),1,1,0) else draw_text(508,192+160,"JÄVLA ÄCKEL!!")


if background_color=c_black draw_set_color(make_color_hsv(120,140,120)) else draw_set_color(make_color_hsv(180,50,200))
draw_set_font(font0)
draw_set_halign(fa_center)
if my_question<9 draw_text_transformed(512,192+160+my_y,question[my_question]+"#>"+string_upper(keyboard_string),1,1,0) else draw_text(512,192+160,"JÄVLA ÄCKEL!!")
if my_y>0 my_y-=32
if my_question<10 {
draw_set_font(font5)
draw_set_color(c_black)
draw_text(room_width/2-1,room_height*0.05,subtext[my_question])
draw_text(room_width/2+1,room_height*0.05,subtext[my_question])
draw_text(room_width/2,room_height*0.05-1,subtext[my_question])
draw_text(room_width/2,room_height*0.05+1,subtext[my_question])
draw_set_color(c_white)
draw_text(room_width/2,room_height*0.05,subtext[my_question])
}

draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if (string_lower(keyboard_string)="ja" or string_lower(keyboard_string)="yes") and my_question<9 {sound_stop(sndTalk) sound_stop(sndYell) my_question+=1 sound_loop(sndYell)} else {
if my_question<9 {sound_stop(sndYell) sound_loop(sndTalk) my_question=0 subtext[0]="ARE YOU LYING? YES OR NO?" question[0]="LJUGER DU? JA ELLER NEJ!"}
if my_question=9 {sound_stop(sndTalk) sound_stop(sndYell) {
global.my_room=rmEnd
global.text="NU RÄCKER DET!"
global.subtext="I'VE HAD IT!"
room_goto(rmMessage)
}
}
}
image_speed=0.5
alarm[0]=60
keyboard_string=""
// --- end code ---
