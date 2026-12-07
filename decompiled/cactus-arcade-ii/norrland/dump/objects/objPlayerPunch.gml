// object objPlayerPunch (index 69)
// sprite: sprPlayerPunch
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
distance=1024
image_speed=0
hspeed=0
punched=0
attack=0
dead=0
image_xscale=6
image_yscale=5
x=0
y=80
my_x=0
index=0
flash=0
wait=10
select=0
gameover=70
sound_play(sndStartFight)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if wait>0 wait-=1
image_index=index
if dead=1 my_x-=32
x=my_x
sprite_index=sprPlayerPunch
if attack>0 and dead=0 {
if index<3 index+=0.5
attack-=1
}

if flash=0 draw_set_color(make_color_hsv(0,200,200)) else draw_set_color(make_color_hsv(random(50),200,200))
if flash>0 flash-=1
draw_rectangle(0,80,room_width,400,0)
draw_snap()
if punched<2 and dead=0 {
if distance<80 {
if attack>0 {flash=25 punched=2 sound_play(sndPunchEnemy)} else {
dead=1
sound_play(sndDie)
}
}
}

if punched=2 {
if distance<1024 distance+=8 else room_goto(global.my_room)
} else {
distance-=32
}
sprite_index=global.enemy
x=distance
if punched=2 image_index=1 else image_index=0
draw_snap()

if dead=1 {
if gameover>0 gameover-=1 else {
draw_set_font(font3)
draw_set_color(c_maroon)
draw_set_halign(fa_center)
draw_text(506,100,"GAME OVER")
draw_set_font(font0)
if select=0 draw_text(494,300,"X CONTINUE#  END") else draw_text(494,300,"  CONTINUE#X END")
draw_set_halign(fa_left)

draw_set_font(font3)
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(512,100,"GAME OVER")
draw_set_font(font0)
if select=0 draw_text(500,300,"X CONTINUE#  END") else draw_text(500,300,"  CONTINUE#X END")
draw_set_halign(fa_left)
}
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if dead=1 and gameover=0 {
if select=0  {sound_play(sndContinue) game_load("checkpoint")} else {sound_play(sndDrum) game_restart()}
}
if wait>0 exit
if dead=1 or index>0 exit
attack=15
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if dead=0 exit
select=!select
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if dead=0 exit
select=!select
sound_play(sndSelect)
// --- end code ---
