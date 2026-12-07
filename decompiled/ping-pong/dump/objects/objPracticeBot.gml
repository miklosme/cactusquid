// object objPracticeBot (index 17)
// sprite: sprPracticeBot
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_splash("ATTACKS")
image_speed=0
alarm[0]=100
/*
return serve
return normal ball
return slow ball
return loop
return chop
return smash
*/
phase=0
ball=0
my_text=""
texttime=0
current[5]="SERVE"
current[6]="NORMAL"
current[7]="SLOW"
current[8]="LOOP"
current[9]="CHOP"
current[10]="SMASH"
current[0]="NORMAL#PRESS Z"
current[1]="SLOW#PRESS Z + LEFT"
current[2]="LOOP#PRESS Z + UP"
current[3]="CHOP#PRESS Z + DOWN"
current[4]="SMASH#PRESS Z + RIGHT"
draw_splash(current[phase])
bgm_Play(global.song2,1)
bgm_FadeVol(global.song1,100,1)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if ball<5
{
sound_play(hitsnd)
ball+=1
image_speed=1
my_id=instance_create(x+42,y+12,objPracticeBall)
my_id.player=1
instance_create(x+42,y+16,objSmack)
if phase=5 my_id.hspeed=-5
if phase=6 my_id.hspeed=-10
if phase=7 my_id.hspeed=-9
if phase=8 {my_id.hspeed=-10 my_id.topspinn=1}
if phase=9 {my_id.hspeed=-10 my_id.backspinn=1}
if phase=10 my_id.hspeed=-13
if phase<5 my_id.hspeed=-10
if phase=1 my_id.hspeed=-11
}
else {
if !instance_exists(objPracticeBall)
{
bgm_FadeVol(global.song2,0,1)
sound_play(win)
bgm_Stop(global.song2)
bgm_FadeVol(global.song2,100,1)
sleep(800)
if phase<10 {phase+=1 ball=0 if phase=5 draw_splash("RETURNS") draw_splash(current[phase]) bgm_Play(global.song2,1)} else {draw_splash("TRAINING COMPLETE") room=intro}
}
}
alarm[0]=140
/*
return serve
return normal ball
return slow ball
return loop
return chop
return smash
*/
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_color(c_gray)
draw_set_font(font1)
draw_text_transformed(512,7,"BALL "+string(ball)+" of 5",6,3,0)
if texttime>0
{
texttime-=1
draw_set_color(c_dkgray)
draw_set_font(font1)
draw_text_transformed(512,72,my_text,6,3,0)
}
draw_normal()
// --- end code ---
