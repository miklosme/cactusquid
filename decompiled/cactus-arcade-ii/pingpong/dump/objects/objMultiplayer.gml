// object objMultiplayer (index 20)
// sprite: -1
// mask: -1
// parent: objGameplay
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
turn=0
score1=0
score2=0
amount=0
draw_splash("GET READY!")
bgm_FadeVol(global.song2,100,1)
bgm_Play(global.song2,1)
bgm_FadeVol(global.song1,100,1)
texttime=0
my_text=""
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
draw_splash("P1 WINS!")
sleep(2000)
room=intro
exit
}
if score2=11
{
texttime=0
bgm_FadeVol(global.song2,0,1)
sound_play(win)
bgm_Stop(global.song2)
sleep(800)
draw_splash("P2 WINS!")
sleep(2000)
room=intro
exit
}
if turn<3 turn+=1 else turn=0
if turn<2 {objMultiPlayerP1.sprite_index=objMultiPlayerP1.serve objMultiPlayerP1.image_speed=0.5} else {objMultiPlayerP2.sprite_index=objMultiPlayerP2.serve objMultiPlayerP2.image_speed=0.5}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if amount>0 
{
if !instance_exists(objBall)
{
if amount>0 amount-=0.05
background_color=merge_color(c_black,c_white,amount)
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
