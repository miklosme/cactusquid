// object objTitle (index 11)
// sprite: sprTitleScreen
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.start=1
{
global.start=0
draw_splash("")
draw_splash('PING PONG!')
draw_splash("")
draw_splash("GAME BY#CACTUS")
draw_splash("")
draw_splash("MUSIC BY#PHLOGISTON")
}
target_y=y
dir=0
image_speed=0
image_index=1
y=-480
my_y=-480
amount=0
draw_set_font(font0)
add=string_width("PING PONG! ")*12
addx=0
dir2=0
draw_x=0
on=1
background_color=make_color_hsv(150,100,100)
bgm_FadeVol(global.song1,100,1)
bgm_FadeVol(global.song2,100,1)
bgm_Play(global.song1,1)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=1 {if dir<90 dir+=1 else image_speed=0.05} else {
if dir>0 dir-=2 else room_goto_next() image_speed=0
}
my_y=target_y+lengthdir_x(420,dir)
if round(random(50))=2 amount=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(make_color_hsv(150,100,150))
draw_text_transformed(floor((512+addx)*(1/6))*6,54,"PING PONG! PING PONG! PING PONG! PING PONG!",12,6,0)
draw_text_transformed(floor((512-addx)*(1/6))*6,186,"PING PONG! PING PONG! PING PONG! PING PONG!",12,6,0)
if addx<add addx+=3 else addx=0
draw_set_color(c_black)
draw_rectangle(0,110,1024,130,0)
if draw_x<room_width draw_rectangle(draw_x,0,1024,110,0)
if draw_x<room_width draw_rectangle(0,130,1024-draw_x,240,0)
y=my_y//+lengthdir_x(12,dir2)
/*
dir2+=3
if amount>0
{
background_color=merge_color(c_black,c_white,amount)
amount-=0.1
}
else background_color=c_black*/

draw_snap()
if on=1 {if draw_x<room_width draw_x+=24} else {if draw_x>0 draw_x-=24}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if dir<90 exit 
on=0
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if dir<90 exit 
on=0
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if dir<90 exit 
on=0
// --- end code ---
