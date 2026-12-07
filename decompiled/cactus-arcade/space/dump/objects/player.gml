// object player (index 0)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
reload=10
gun=global.guns
guns=global.guns
image_speed=0.5
bombs=global.bombs
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
global.guns=guns
global.bombs=bombs
repeat(5) instance_create(x-32+random(64),y-32+random(64),explosion)
if game_play.my_score>game_play.highscore and gameplay.tries=0
{
game_play.highscore=game_play.my_score
file=file_text_open_write("hs_info.dat")
file_text_write_string(file,string(game_play.highscore))
file_text_close(file)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if image_index>=3 image_speed=0
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=8) =====
// --- code action ---
if other.image_index=0 
{
instance_destroy()
if game_play.tries=0 game_play.alarm[0]=100
}
else
{
if other.sprite_index=sprite19 
{
instance_destroy()
if game_play.tries=0 game_play.alarm[0]=100
}
}
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload=0
{
if gun=0
{
bull1=instance_create(round(x)-16,y-56,bullet)
bull2=instance_create(round(x)+8,y-56,bullet)
reload=8
sound_play(shoot1)
}

if gun=1
{
bull1=instance_create(round(x)-16,y-32,bullet2)
bull2=instance_create(round(x)+16,y-32,bullet2)
bull1.change=20
bull2.change=-20
reload=5
sound_play(shoot1)
}

if gun=2
{
instance_create(round(x)-16,y-48,bullet3)
instance_create(round(x)+16,y-48,bullet3)
instance_create(round(x)-16,y-96,bullet3)
instance_create(round(x)+16,y-96,bullet3)
instance_create(round(x)-16,y-128,bullet3)
instance_create(round(x)+16,y-128,bullet3)
reload=15
sound_play(shoot1)
}

if gun=3
{
bull1=instance_create(round(x)-24,y-40,bullet4)
bull2=instance_create(round(x)+16,y-40,bullet4)
bull3=instance_create(round(x)-8,y-40,bullet4)
bull4=instance_create(round(x),y-40,bullet4)
bull1.direction=120
bull2.direction=60
bull3.direction=90
bull4.direction=90
reload=5
sound_play(shoot2)
}
}

if bombs>0 and !instance_exists(bomb)
{
thespeed=4
repeat bombs
{
sound_play(missile)
my_b1=instance_create(x-8,y,bomb)
my_b2=instance_create(x,y,bomb)
my_b1.hspeed=thespeed
my_b2.hspeed=-thespeed
thespeed+=1
}
}
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
y+=8
if y<32 y=32
if y>448 y=448
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
x+=8
if x<24 x=24
if x>616 x=616
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
y-=8
if y<32 y=32
if y>448 y=448
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
x-=8
if x<24 x=24
if x>616 x=616
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---

// ===== EVENT: keypress 4 (type=9, subtype=52) =====
// --- code action ---
if guns>2 gun=3
// --- end code ---

// ===== EVENT: keypress 3 (type=9, subtype=51) =====
// --- code action ---
if guns>1 gun=2
// --- end code ---

// ===== EVENT: keypress 2 (type=9, subtype=50) =====
// --- code action ---
if guns>0 gun=1
// --- end code ---

// ===== EVENT: keypress 1 (type=9, subtype=49) =====
// --- code action ---
if guns>0 gun=0
// --- end code ---
