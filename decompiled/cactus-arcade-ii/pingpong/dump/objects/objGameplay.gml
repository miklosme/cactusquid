// object objGameplay (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
turn=0
score1=0
score2=0
amount=0
spr[0]=sprEnemy1Hit
spr[1]=sprEnemy2Hit
spr[2]=sprEnemy3Hit
spr[3]=sprEnemy4Hit
draw_match("DINO vs BUNK",0)
bgm_Play(global.song2,1)
bgm_FadeVol(global.song1,100,1)
texttime=0
my_text=""
global.matchtime=0
global.matches=1
global.wonballs=0
global.lostballs=0
global.fouls=0
global.totalfouls=0
global.supers=0
global.totalwon=0
global.totallost=0
global.superstotal=0
global.totaltime=0
global.perfectgames=0
global.perfect=0

//match stats time, fouls, supers, perfect
//game stats total matches, total time, total fouls, total lost, total won, total lost, total supers
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if score1=10 or score2=10 {my_text="MATCH BALL" texttime=50}
if score1=11
{
texttime=0
bgm_FadeVol(global.song2,0,1)
sound_play(win)
bgm_Stop(global.song2)
sleep(800)
with objEnemy
{
if object_index=objEnemy1 
{
instance_destroy()
draw_stats()
global.matches+=1
global.matchtime=0
global.fouls=0
global.perfect=0
global.supers=0
instance_create(x,y,objEnemy2)
}
if object_index=objEnemy2 
{
instance_destroy()
draw_stats()
global.matches+=1
global.matchtime=0
global.fouls=0
global.perfect=0
global.supers=0
instance_create(x,y,objEnemy3)
}
if object_index=objEnemy3 
{
instance_destroy()
draw_stats()
global.matches+=1
global.matchtime=0
global.fouls=0
global.perfect=0
global.supers=0
instance_create(x,y,objEnemy4)
}
if object_index=objEnemy4 instance_destroy()
}
if instance_exists(objEnemy2) {draw_match("DINO vs PASZTOR",1)}
if instance_exists(objEnemy3) {draw_match("DINO vs HOFF",2)}
if instance_exists(objEnemy4) {draw_match("DINO vs NOIR",3)}
if !instance_exists(objEnemy) {draw_stats() draw_splash("DINO WINS!") draw_total_stats() sleep(2000) room=intro exit}
turn=0
bgm_FadeVol(global.song2,100,1)
bgm_Play(global.song2,1)
objLeftPlayer.sprite_index=sprLeftPlayerServe objLeftPlayer.image_speed=0.5
objLeftPlayer.gauge=0
score1=0
score2=0
exit
}
if score2=11
{
texttime=0
bgm_FadeVol(global.song2,0,1)
sound_play(lose)
sleep(800)
bgm_Stop(global.song2)
turn=0
draw_splash("GAME OVER")
draw_total_stats()
sleep(2000)
room=intro
exit
}
if turn<3 turn+=1 else turn=0
if turn<2 {objLeftPlayer.sprite_index=sprLeftPlayerServe objLeftPlayer.image_speed=0.5} else {
with objEnemy
{
if sprite_index=sprEnemy1Hit sprite_index=sprEnemy1Serve
if sprite_index=sprEnemy2Hit sprite_index=sprEnemy2Serve
if sprite_index=sprEnemy3Hit sprite_index=sprEnemy3Serve
if sprite_index=sprEnemy4Hit sprite_index=sprEnemy4Serve
image_speed=0.5
}
}
objLeftPlayer.gauge=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
global.matchtime+=1
global.totaltime+=1
if amount>0 
{
if !instance_exists(objBall)
{
if amount>0 amount-=0.05
background_color=merge_color(c_black,c_white,amount)
}
}

i=0
if objLeftPlayer.gauge>6 objLeftPlayer.gauge=6
if objLeftPlayer.gauge<6 draw_set_color(make_color_hsv(0,100,100)) else draw_set_color(make_color_hsv(0,150,255))
if global.mode=0
{
repeat (objLeftPlayer.gauge)
{
draw_rectangle(180+i*48,66,180+i*48+36,72,0)
i+=1
}
}
draw_set_font(font0)
draw_set_color(c_gray)
draw_set_halign(fa_left)
draw_text_transformed(660,12,"P2:"+string(score2),6,3,0)
draw_text_transformed(180,12,"P1:"+string(score1),6,3,0)
if texttime>0
{
texttime-=1
draw_set_halign(fa_center)
draw_set_color(c_dkgray)
draw_set_font(font1)
draw_text_transformed(512,72,my_text,6,3,0)
}
// --- end code ---
