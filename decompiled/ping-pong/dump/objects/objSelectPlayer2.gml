// object objSelectPlayer2 (index 21)
// sprite: sprPlayerMugShots
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
y+=12
select=0
my_x=x
x+=1200

dir=0
draw_set_font(font0)
add=string_width("PING PONG! ")*12
addx=0
dir2=0
draw_x=0
on=1
background_color=make_color_hsv(150,100,100)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=1 {if x>my_x x-=24} else {x-=24}

i=0
repeat (5)
{
if i=select and global.p2sprite<0 draw_sprite_ext(sprite_index,i,x+148*i,y-15,1,1,0,c_white,1) else draw_sprite_ext(sprite_index,i,x+148*i,y,1,1,0,c_white,1)
i+=1
}
// --- end code ---

// ===== EVENT: keypress P (type=9, subtype=80) =====
// --- code action ---
if global.p2sprite>0 exit
if x=my_x
{
if !sound_isplaying(win) sound_play(win)
if select=0 global.p2sprite=sprLeftPlayerHit
if select=1 global.p2sprite=sprEnemy1Hit
if select=2 global.p2sprite=sprEnemy2Hit
if select=3 global.p2sprite=sprEnemy3Hit
if select=4 global.p2sprite=sprEnemy4Hit
}
// --- end code ---

// ===== EVENT: keypress O (type=9, subtype=79) =====
// --- code action ---
if global.p2sprite>0 exit
if x=my_x
{
if !sound_isplaying(win) sound_play(win)
if select=0 global.p2sprite=sprLeftPlayerHit
if select=1 global.p2sprite=sprEnemy1Hit
if select=2 global.p2sprite=sprEnemy2Hit
if select=3 global.p2sprite=sprEnemy3Hit
if select=4 global.p2sprite=sprEnemy4Hit
}
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if global.p2sprite>0 exit
sound_play(bouncesnd)
if select<4 select+=1 else select=0
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if global.p2sprite>0 exit
sound_play(bouncesnd)
if select>0 select-=1 else select=4
// --- end code ---
