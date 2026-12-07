// object objBall (index 3)
// sprite: sprBallSlowest
// mask: sprBallSlowest
// parent: -100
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
if serve=1 {serve=0 safe=0} else {
if (player=0 and x<other.x+180) {safe=0 objGameplay.my_text="P1 FOUL" sound_play(bad) objGameplay.texttime=50}
if (player=1 and x>other.x+180) {safe=0 objGameplay.my_text="P2 FOUL" sound_play(bad) objGameplay.texttime=50}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if safe=0 {
if player=0 {global.fouls+=1 global.totalfouls+=1 global.lostballs+=1 objGameplay.score2+=1 if objGameplay.score2<11 {objGameplay.my_text="P2 SCORE" sound_play(bad)} else objGameplay.my_text="P2 WINS" objGameplay.texttime=50}
if player=1 {global.wonballs+=1 objGameplay.score1+=1 if objGameplay.score1<11 {objGameplay.my_text="P1 SCORE" sound_play(good)} else objGameplay.my_text="P1 WINS" objGameplay.texttime=50}
}
else
{
if player=0 {global.wonballs+=1 objGameplay.score1+=1 if objGameplay.score1<11 {objGameplay.my_text="P1 SCORE" sound_play(good)} else objGameplay.my_text="P1 WINS" objGameplay.texttime=50}
if player=1 {global.lostballs+=1 objGameplay.score2+=1 if objGameplay.score2<11 {objGameplay.my_text="P2 SCORE" sound_play(bad)} else objGameplay.my_text="P2 WINS" objGameplay.texttime=50}
}
if objGameplay.my_text="P2 WINS" and objGameplay.score2=11 and objGameplay.score1=0 objGameplay.my_text="P2 WINS#PERFECT!"
if objGameplay.my_text="P1 WINS" and objGameplay.score1=11 and objGameplay.score2=0 {global.perfectgames+=1 global.perfect=1 objGameplay.my_text="P1 WINS#PERFECT!"}
objGameplay.alarm[0]=40
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
