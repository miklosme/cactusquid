// object gameplay (index 2)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
playername=global.playername
jbfmod_init(3,16);
music=floor(random(3))
if music=0 jbfmod_load_song(1,"c64_v2.mod");
if music=1 jbfmod_load_song(1,"death.xm");
if music=2 jbfmod_load_song(1,"digitalb.mod");
jbfmod_play_song(1);
jbfmod_set_master_volume(355)
if !file_exists('retro2.bh')
{
my_file=file_text_open_write('retro2.bh')
file_text_write_string(my_file,'0')
file_text_close(my_file)
}
my_file=file_text_open_read('retro2.bh')
highscore=file_text_read_string(my_file)
highscore=real(highscore)
highscore=highscore/768
if frac(highscore)>0 game_end()
file_text_close(my_file)
// --- end code ---
// --- code action ---
level=60
explosion=0
reload=1
alarm[0]=30*room_speed
time_slow=0
bounce=0
homing=0
controls=0
select=0
up[0]='Laser'
up[1]='Multibomb'
up[2]='Homing Bullets'
up[3]='Time Slow'
opt[0]='START GAME'
opt[1]='CONTROLS:#MOUSE'
opt[2]='MUSIC'
opt[3]='SUBMIT SCORE'
opt[4]='VIEW HIGHSCORES'
opt[5]='QUIT'
size=0
size_change=0.25
gamescore=0
ulevel=0
fgamescore=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if fgamescore<gamescore fgamescore+=5
if fgamescore>gamescore fgamescore=gamescore
if round(random(level))=2 
{
chance=floor(random(3))
if chance=0 instance_create(random(room_width),-16,enemy1)
if chance=1 instance_create(random(room_width),-16,enemy2)
if chance=2 instance_create(random(room_width),-16,enemy3)
}
if round(random(400))=2 and reload=0
{
instance_create(random(room_width),-16,upgrade)
reload=1
alarm[0]=30*room_speed
}
if explosion>0
{
explosion-=1
background_color=merge_color(c_black,c_white,explosion/10)
}
if time_slow>0
{
if room_speed>30 room_speed-=1
time_slow-=1
}
else
{
if room_speed<60 room_speed+=1
}
if bounce>0 bounce-=1
if round(random(2000))=2 and reload=1
{
instance_create(random(room_width),-16,pu)
}
if homing>0 homing-=1
if music=0 opt[2]='MUSIC: C64 V2'
if music=1 opt[2]='MUSIC: DEATH JOURNEY'
if music=2 opt[2]='MUSIC: DIGITAL BASS-LINE'
if controls=0 opt[1]='CONTROLS: MOUSE'
if controls=1 opt[1]='CONTROLS: KEYBOARD'
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if size<0 size_change=0.25
if size>5 size_change=-0.25
size+=size_change
if !instance_exists(player)
{
draw_set_color(c_white)
draw_set_font(font1)
draw_text(182,233,"USER : " +string_upper(global.playername) +"    HIGHSCORE : " +string(highscore))
draw_set_font(font0)
draw_sprite(title_spr,0,400,200)
number=0
draw_y=0
repeat (6)
{
if select=number draw_set_color(c_white) else draw_set_color(c_gray)
draw_text(456,259+draw_y,opt[number])
draw_y+=22
number+=1
}
}

if instance_exists(player)
{
draw_set_color(c_white)
draw_set_font(font1)
draw_text(62,52,"SCORE:")
draw_text(126,52,fgamescore)
draw_text(62,66,"UPGRADES:")
draw_text(126,66,ulevel)
draw_set_font(font0)
if player.target>0
{
draw_set_color(c_black)
draw_rectangle(60,548,61+((player.target/1200)*150),570,0)
draw_set_color(c_white)
draw_rectangle(60,548,61+((player.target/1200)*150),570,1)
}
if bounce>0
{
draw_set_color(c_black)
draw_rectangle(60+((800-32)/4)*1,548,61+((800-32)/4)*1+((bounce/1200)*150),570,0)
draw_set_color(c_white)
draw_rectangle(60+((800-32)/4)*1,548,61+((800-32)/4)*1+((bounce/1200)*150),570,1)
}
if homing>0
{
draw_set_color(c_black)
draw_rectangle(60+((800-32)/4)*2,548,61+((800-32)/4)*2+((homing/1200)*150),570,0)
draw_set_color(c_white)
draw_rectangle(60+((800-32)/4)*2,548,61+((800-32)/4)*2+((homing/1200)*150),570,1)
}
if time_slow>0
{
draw_set_color(c_black)
draw_rectangle(60+((800-32)/4)*3,548,61+((800-32)/4)*3+((time_slow/600)*150),570,0)
draw_set_color(c_white)
draw_rectangle(60+((800-32)/4)*3,548,61+((800-32)/4)*3+((time_slow/600)*150),570,1)
}
}

number=0
repeat (4)
{
draw_set_color(c_gray)
if instance_exists(player) {if number=0 and player.target>0 draw_set_color(c_white)}
if number=1 and bounce>0 draw_set_color(c_white)
if number=2 and homing>0 draw_set_color(c_white)
if number=3 and time_slow>0 draw_set_color(c_white)
draw_text(64+((800-32)/4)*number,550,up[number])
number+=1
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if !instance_exists(player)
{
if select<5 select+=1 else select=0
sound_play(menu1)
}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if !instance_exists(player)
{
if select>0 select-=1 else select=5
sound_play(menu1)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if instance_exists(player) {with player instance_destroy()} else game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player)
{
if select=0
{
sound_play(start)
ulevel=0
if instance_number(enemies)>0 sound_play(expload)
if controls=0 instance_create(400,512,player_mouse)
if controls=1 instance_create(400,512,player_keyboard)
with enemies 
{
instance_destroy()
}
with upgrade
{
repeat 32
{
my_particle=instance_create(x,y,bullet)
my_particle.direction=random(360)
my_particle.speed=3+random(8)
}
instance_destroy()
}
with pu
{
repeat 32
{
my_particle=instance_create(x,y,bullet)
my_particle.direction=random(360)
my_particle.speed=3+random(8)
}
instance_destroy()
}
level=60
gamescore=0
}
if select=1 {sound_play(menu2) if controls=0 controls=1 else controls=0}
if select=2 
{
sound_play(menu2)
if music<2 music+=1 else music=0
if music=0 jbfmod_load_song(1,"c64_v2.mod");
if music=1 jbfmod_load_song(1,"death.xm");
if music=2 jbfmod_load_song(1,"digitalb.mod");
jbfmod_play_song(1);
jbfmod_set_master_volume(355)
}
if select=3 {sound_play(menu2) send_highscore()}
if select=5 {sound_play(menu2) game_end()}
}
// --- end code ---
if (action_if_variable(select, 4, 0))
{
action_webpage(http://h1.ripway.com/cactussoft/retroIIscores.php);
action_end_game();
}
