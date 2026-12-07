// object objPracticeBall (index 18)
// sprite: sprBallSlowest
// mask: sprBallSlowest
// parent: objBall
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
gravity=0.25
global.minspeed=10000
global.maxspeed=0
backspinn=0
topspinn=0
safe=0
smokeball=0
serve=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_index=direction*0.1
if speed<6 sprite_index=sprBallSlowest
if speed>6 and speed<13 sprite_index=sprBallSlow
if speed>13 sprite_index=sprBallNormal
if speed<global.minspeed global.minspeed=speed
if speed>global.maxspeed global.maxspeed=speed
if smokeball=1
{
dir=point_direction(lastx,lasty,x,y)
dist=point_distance(lastx,lasty,x,y)
i=1
repeat (4)
{
instance_create(lastx+lengthdir_x(dist*(i/4),dir),lasty+lengthdir_y(dist*(1/i),dir),objSmoke)
i+=1
}
}
lastx=x
lasty=y
// --- end code ---

// ===== EVENT: collision with objTable (type=4, subtype=2) =====
// --- code action ---
if other.solid=0 exit
safe=1
move_contact_solid(direction,speed*2)
vspeed=-abs(vspeed)
if vspeed<-4 vspeed=-4
if hspeed>0
{
if topspinn=1 hspeed+=abs(hspeed)*0.35
if backspinn=1 hspeed-=abs(hspeed)*0.3
}
else
{
if topspinn=1 hspeed-=abs(hspeed)*0.35
if backspinn=1 hspeed+=abs(hspeed)*0.3
}
sound_play(bouncesnd)
topspinn=0
backspinn=0
safe=1
if (player=0 and x<other.x+180) {safe=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if safe=0 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}
if objPracticeBall.player=1 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FAIL" objPracticeBot.texttime=50}
if objPracticeBot.phase<=4
{
if objPracticeBot.phase=0 {if hspeed<12 or hspeed>12 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}}
if objPracticeBot.phase=1 {if hspeed<9 or hspeed>9 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}}
if objPracticeBot.phase=2 {if hspeed<12*1.34 or hspeed>12*1.36 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}}
if objPracticeBot.phase=3 {if hspeed<12*0.69 or hspeed>12*0.71 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}}
if objPracticeBot.phase=4 {if hspeed<16 or hspeed>16 {objPracticeBot.ball=0 objPracticeBot.my_text="P1 FOUL" objPracticeBot.texttime=50}}

current[5]="SERVE"
current[6]="NORMAL"
current[7]="SLOW"
current[8]="LOOP"
current[9]="CHOP"
current[10]="SMASH"
current[0]="NORMAL##PRESS Z"
current[1]="SLOW##PRESS Z + LEFT"
current[2]="LOOP##PRESS Z + UP"
current[3]="CHOP##PRESS Z + DOWN"
current[4]="SMASH##PRESS Z + RIGHT"
}
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
