// object game_play (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
tries=3
reload=100
wave=100
bosses=0
reload=100
ts_i=0
show_title=1
alarm[1]=60+random(100)
jbfmod_init(1,16)
jbfmod_load_song(1,'ACE2.MOD')
jbfmod_play_song(1)
jbfmod_set_master_volume(355)
bg_dir=0
repeat 16
{
instance_create(random(room_width),random(room_height),star)
}
if file_exists("hs_info.dat")
{
file=file_text_open_read("hs_info.dat")
highscore=file_text_read_string(file)
highscore=real(highscore)
file_text_close(file)
}
else
{
file=file_text_open_write("hs_info.dat")
highscore=file_text_write_string(file,"0")
highscore=0
file_text_close(file)
}
my_score=0
highscore_x=-180-(string_length('TK: '+string(highscore))*24)
hs_print=highscore_x
score_print=-240
score_x=-180-(string_length('K: '+string(my_score))*24)
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
ts_i=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
show_title=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) show_title=0
score_x=-180-(string_length('TK: '+string(my_score))*24)
highscore_x=-180-(string_length('K: '+string(highscore))*24)
if round(random(8))=1 instance_create(random(room_width),-8,star)
if instance_exists(boss) {if bg_dir<360 bg_dir+=4 else bg_dir=0} else {if bg_dir>0 bg_dir-=4}

if explode>0 {explode=0 sound_play(exp1)}

if !instance_exists(player) exit
if wave=19 and instance_exists(enemy) exit
if wave=39 and instance_exists(enemy) exit
if wave=59 and instance_exists(enemy) exit
if wave=79 and instance_exists(enemy) exit
if wave=99 and instance_exists(enemy) exit
if wave=119 and instance_exists(enemy) exit
if wave=159 and instance_exists(enemy) exit
if wave=160 exit

if instance_number(boss)>0 exit
if reload=0 
{
chance=floor(random(2*(1+floor(wave/20))))
wave+=1

if wave=20//boss1 two_gun ship
{
instance_create(320,-100,boss1)
exit
}

if wave=40//boss2 four gun ship
{
instance_create(320,-100,boss2)
exit
}

if wave=60//boss3 crab
{
instance_create(320,-100,boss3)
exit
}

if wave=80//boss4 three head
{
instance_create(320,-100,boss4)
exit
}

if wave=100//boss5 disc
{
instance_create(320,-100,boss5)
exit
}

if wave=120//boss6 caterpillar
{
instance_create(320,-100,boss6)
exit
}

if wave=160//boss7 caterpillar
{
instance_create(320,-100,boss7)
exit
}

if chance=0//brainy
{
reload=round(60+random(90))
number=2+round(random(6))
if frac(number/2)=0
{
start_x=64
start_y=-64
repeat(number/2)
{
instance_create(320+start_x,start_y,vessel)
instance_create(320-start_x,start_y,vessel)
start_x+=192
start_y-=64
}
}
else
{
start_x=32
start_y=-64
repeat (number)
{
instance_create(start_x,start_y,vessel)
start_x+=((640-64)/(number-1))
start_y-=64
}
}
}

if chance=1//vessel
{
reload=round(100+random(120))
number=2+round(random(4))
if frac(number/2)=0
{
start_x=64
repeat(number/2)
{
instance_create(320+start_x,-32,brainy)
instance_create(320-start_x,-32,brainy)
start_x+=192
}
}
else
{
start_x=32
repeat (number)
{
instance_create(start_x,-32,brainy)
start_x+=((640-64)/(number-1))
}
}
}

if chance=2//small spider
{
reload=round(60+random(90))
number=10+round(random(40))
repeat number instance_create(random(room_width),-100-random(240),small_spider)
}

if chance=3//crab fighter
{
reload=round(60+random(90))
number=3+round(random(7))
dir=round(random(1))
start_y=random(200)
if dir=0 start_x=-32
if dir=1 start_x=672
if dir=0 target_x=32
if dir=1 target_x=640-32
repeat number
{
my_i=instance_create(start_x,start_y,crab_fighter)
my_i.target_x=target_x
if dir=1 target_x-=((640-64)/(number-1)) else target_x+=((640-64)/(number-1))
if dir=0 start_x-=96
if dir=1 start_x+=96
}
}

if chance=4//cluster
{
reload=round(60+random(90))
number=4+round(random(6))
repeat number instance_create(random(room_width),-24-random(96),cluster)
}

if chance=5//jellyfish
{
reload=180
repeat 2 instance_create(random(room_width),580,jellyfish)
}

if chance=6//shootbird
{
reload=180
repeat (1+round(random(1))) instance_create(random(room_width),-96-random(256),shootbird)
}

if chance=7//bats
{
reload=round(60+random(90))
number=3+round(random(20))
dir=round(random(1))
if dir=0 start_x=-32
if dir=1 start_x=672
repeat number
{
my_i=instance_create(start_x,random(480),bat)
if dir=0 start_x-=96
if dir=1 start_x+=96
}
}

if chance=8//snake
{
reload=100
instance_create(random(room_width),-96-random(96),snake)
}

if chance=9//bubble
{
reload=100
instance_create(random(room_width),-96-random(96),bubble)
}

if chance=10//mine
{
reload=round(60+random(90))
number=10+round(random(40))
repeat number instance_create(random(room_width),-100-random(240),mine)
}

if chance=11//shooter
{
reload=180
repeat 2 instance_create(random(room_width),580,shooter)
}

}
else reload-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if show_title=1 draw_sprite_ext(title_spr,ts_i,320,200,8,8,0,c_white,1)
if ts_i>0 {if ts_i<11 ts_i+=0.25 else {ts_i=0 alarm[1]=60+random(100)}}
if wave=160 and instance_exists(player) and !instance_exists(boss)
{
if player.visible=1
{
player.visible=0
player.reload=1000
instance_create(player.x,player.y,fly)
}
draw_set_color(c_red)
draw_set_font(font0)
draw_text_transformed(32,144,'CONGRATULATIONS!',8,8,0)
draw_text_transformed(96,200,'YOU HAVE TRULY',8,8,0)
draw_text_transformed(96,256,'FUCKED SPACE!',8,8,0)
}
draw_set_color(c_red)
draw_set_font(font0)
draw_sprite_ext(highskull_spr,0,round(hs_print/8)*8,48,8,8,0,c_white,1) 
draw_text_transformed(round(hs_print/8)*8+48,32,string(highscore),8,8,0)
draw_sprite_ext(skull_spr,0,round(score_print/8)*8,480-80,8,8,0,c_white,1) 
draw_text_transformed(round(score_print/8)*8+48,480-96,string(my_score),8,8,0)
if !instance_exists(player) and show_title=0 and tries>0 draw_text_transformed(144,240,"LIVES LEFT: "+string(tries),8,8,0)
if show_title=1
{
if hs_print<32 hs_print+=8
if score_print>score_x score_print-=8
}
else
{
if score_print<32 score_print+=8
if hs_print>highscore_x hs_print-=8
}
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if show_title=1
{
instance_create(320,320,player)
ts_i=0
show_title=0
wave=10
with enemy {instance_destroy() instance_create(x,y,explosion)}
with powerup {instance_destroy() instance_create(x,y,explosion)}
my_score=0
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(player) exit
if show_title=1 or tries=0
{
tries=3
global.guns=0
global.bombs=0
instance_create(320,320,player)
ts_i=0
show_title=0
wave=10
with enemy {instance_destroy() instance_create(x,y,explosion)}
with powerup {instance_destroy() instance_create(x,y,explosion)}
my_score=0
}
else
{
tries-=1
if global.guns>0 global.guns-=1
if global.bombs>0 global.bombs-=2
instance_create(320,320,player)
with enemy {if instance_exists(boss) exit instance_destroy() instance_create(x,y,explosion)}
with powerup {instance_destroy() instance_create(x,y,explosion)}
}
// --- end code ---
