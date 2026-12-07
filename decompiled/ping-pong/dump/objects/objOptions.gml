// object objOptions (index 16)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
choice[0,0]="SINGLE PLAYER"
choice[0,1]="TWO PLAYER"
choice[0,2]="TRAINING"
choice[1,0]="NORMAL"
choice[1,1]="HARD"
choice[2,0]="ORIGINAL"
choice[2,1]="REALISTIC"
choice[3,0]="NORMAL"
choice[3,1]="ONE SWITCH"
global.players=0
global.hard=0
global.mode=0
global.controls=0
select=0
level=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_halign(fa_center)
if level=0
{
i=0
repeat (3)
{
if select=i draw_set_color(c_gray) else draw_set_color(c_dkgray)
draw_text_transformed(512,78+33*i,choice[level,i],6,3,0)
i+=1
}
}
else
{
i=0
repeat (2)
{
if select=i draw_set_color(c_gray) else draw_set_color(c_dkgray)
draw_text_transformed(512,78+33*i,choice[level,i],6,3,0)
i+=1
}
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
sound_play(hitsnd)
choice[0,0]="SINGLE PLAYER"
choice[0,1]="TWO PLAYER"
choice[0,2]="TRAINING"
choice[1,0]="NORMAL"
choice[1,1]="HARD"
choice[2,0]="ORIGINAL"
choice[2,1]="REALISTIC"
choice[3,0]="NORMAL"
choice[3,1]="ONE SWITCH"
if level=0
{
if select=1 global.players=1
if select=2 {bgm_FadeVol(global.song1,0,800) sleep(800) bgm_Stop(global.song1) room_goto(practice)}
level+=1
select=0
exit
}
if level=1
{
if select=1 global.hard=1
level+=1
if global.players=1 level+=1
select=0
exit
}
if level=2
{
if select=1 global.mode=1
bgm_FadeVol(global.song1,0,800) sleep(800) bgm_Stop(global.song1) room_goto(gameplay)
exit
}
if level=3
{
if select=1 global.controls=1
sleep(100) room_goto(character)
exit
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
sound_play(bouncesnd)
if level=0 {if select<2 select+=1 else select=0 exit}
select=!select
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
sound_play(bouncesnd)
if level=0 {if select>0 select-=1 else select=2 exit}
select=!select
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
sound_play(hitsnd)
choice[0,0]="SINGLE PLAYER"
choice[0,1]="TWO PLAYER"
choice[0,2]="TRAINING"
choice[1,0]="NORMAL"
choice[1,1]="HARD"
choice[2,0]="ORIGINAL"
choice[2,1]="REALISTIC"
choice[3,0]="NORMAL"
choice[3,1]="ONE SWITCH"
if level=0
{
if select=1 global.players=1
if select=2 {bgm_FadeVol(global.song1,0,800) sleep(800) bgm_Stop(global.song1) room_goto(practice)}
level+=1
select=0
exit
}
if level=1
{
if select=1 global.hard=1
level+=1
if global.players=1 level+=1
select=0
exit
}
if level=2
{
if select=1 global.mode=1
bgm_FadeVol(global.song1,0,800) sleep(800) bgm_Stop(global.song1) room_goto(gameplay)
exit
}
if level=3
{
if select=1 global.controls=1
sleep(100) room_goto(character)
exit
}
// --- end code ---
