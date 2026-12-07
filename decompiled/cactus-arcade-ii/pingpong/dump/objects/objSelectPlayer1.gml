// object objSelectPlayer1 (index 15)
// sprite: sprPlayerMugShots
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
select=0
my_x=x
x-=1200
y+=1
dir=0
draw_set_font(font0)
add=string_width("PING PONG! ")*12
addx=0
dir2=0
draw_x=0
on=1
background_color=make_color_hsv(150,100,100)
global.p1sprite=-2
global.p2sprite=-2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(make_color_hsv(150,100,150))
draw_text_transformed(floor((512+addx)*(1/6))*6,57,"PING PONG! PING PONG! PING PONG! PING PONG!",12,6,0)
draw_text_transformed(floor((512-addx)*(1/6))*6,188,"PING PONG! PING PONG! PING PONG! PING PONG!",12,6,0)
if addx<add addx+=3 else addx=0
draw_set_color(c_black)
draw_rectangle(0,113,1024,131,0)
if draw_x<room_width draw_rectangle(draw_x,0,1024,113,0)
if draw_x<room_width draw_rectangle(0,131,1024-draw_x,240,0)
if on=1 {if x<my_x x+=24 if draw_x<room_width draw_x+=24} else {x+=24 if draw_x>-48 draw_x-=24 else {bgm_FadeVol(global.song1,0,800) sleep(800) bgm_Stop(global.song1) room=multiplayer}}



i=0
repeat (5)
{
if i=select and global.p1sprite<0 draw_sprite_ext(sprite_index,i,x+148*i,y-15,1,1,0,c_white,1) else draw_sprite_ext(sprite_index,i,x+148*i,y,1,1,0,c_white,1)
i+=1
}

if global.p1sprite>0 and global.p2sprite>0 {on=0 with objSelectPlayer2 on=0}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if global.p1sprite>0 exit
if x=my_x
{
if !sound_isplaying(win) sound_play(win)
if select=0 global.p1sprite=sprLeftPlayerHit
if select=1 global.p1sprite=sprEnemy1Hit
if select=2 global.p1sprite=sprEnemy2Hit
if select=3 global.p1sprite=sprEnemy3Hit
if select=4 global.p1sprite=sprEnemy4Hit
}
// --- end code ---

// ===== EVENT: keypress H (type=9, subtype=72) =====
// --- code action ---
if global.p1sprite>0 exit
sound_play(bouncesnd)
if select<4 select+=1 else select=0
// --- end code ---

// ===== EVENT: keypress F (type=9, subtype=70) =====
// --- code action ---
if global.p1sprite>0 exit
sound_play(bouncesnd)
if select>0 select-=1 else select=4
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if global.p1sprite>0 exit
if x=my_x
{
if !sound_isplaying(win) sound_play(win)
if select=0 global.p1sprite=sprLeftPlayerHit
if select=1 global.p1sprite=sprEnemy1Hit
if select=2 global.p1sprite=sprEnemy2Hit
if select=3 global.p1sprite=sprEnemy3Hit
if select=4 global.p1sprite=sprEnemy4Hit
}
// --- end code ---
