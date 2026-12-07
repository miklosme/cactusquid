// object gameplay (index 4)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
combo=0
combotime=0
my_score=0
dir1=0
dir2=0
left=0
right=0
up=0
down=0
my_dir=0
reload=0
v=0
draw=5.99
bgm_init()
song=bgm_LoadMod("BDM.xm")
bgm_Play(song,1)
alpha=1
scoreshake=0
level=0

name=""
keyboard_string=""
if file_exists("profile")
{
my_file=file_text_open_read("profile")
name=file_text_read_string(my_file)
name=string_copy(name,1,12)
file_text_close(my_file)
}

if !file_exists("highscore")
{
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,"0")
highscore=0
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("highscore")
highscore=file_text_read_real(my_file)
file_text_close(my_file)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(120))=2 left=0
if round(random(120))=2 up=0 
if round(random(120))=2 down=0
if round(random(180))=2 left=1
if round(random(180))=2 up=1 
if round(random(180))=2 down=1
if reload>0 reload-=1 else
{
reload=10
if left=1
{
my_id=instance_create(0,180,bgpiece)
my_id.diradd=dir1
my_id=instance_create(0,220,bgpiece)
my_id.diradd=dir2
my_id=instance_create(0,260,bgpiece)
my_id.diradd=-dir2
my_id=instance_create(0,300,bgpiece)
my_id.diradd=-dir1

my_id=instance_create(640,180,bgpiece)
my_id.diradd=-dir1
my_id.direction=180
my_id=instance_create(640,220,bgpiece)
my_id.diradd=-dir2
my_id.direction=180
my_id=instance_create(640,260,bgpiece)
my_id.diradd=dir2
my_id.direction=180
my_id=instance_create(640,300,bgpiece)
my_id.diradd=dir1
my_id.direction=180
}
if up=1
{
my_id=instance_create(260,0,bgpiece)
my_id.diradd=dir1
my_id.direction=270
my_id=instance_create(300,0,bgpiece)
my_id.diradd=dir2
my_id.direction=270
my_id=instance_create(340,0,bgpiece)
my_id.diradd=-dir2
my_id.direction=270
my_id=instance_create(380,0,bgpiece)
my_id.diradd=-dir1
my_id.direction=270
}
if down=1
{
my_id=instance_create(260,480,bgpiece)
my_id.diradd=-dir1
my_id.direction=90
my_id=instance_create(300,480,bgpiece)
my_id.diradd=-dir2
my_id.direction=90
my_id=instance_create(340,480,bgpiece)
my_id.diradd=dir2
my_id.direction=90
my_id=instance_create(380,480,bgpiece)
my_id.diradd=dir1
my_id.direction=90
dir1+=-0.5+random(1)
dir2+=-0.5+random(1)
if dir1<-5 dir1=-5
if dir1>5 dir1=5
if dir2<-5 dir2=-5
if dir2>5 dir2=5
}
}
my_dir+=4
v=0.35+lengthdir_x(0.075,my_dir)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font1)

if name=""
{
draw_set_color(c_white)
keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,12)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font1)
draw_text(320,200,"ENTER NAME:#"+keyboard_string)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
exit
}

if instance_exists(player) 
{
if alpha>0 alpha-=0.02
}
else
{
if alpha<1 alpha+=0.02
}
if alpha>0
{
draw_set_alpha(alpha)
if draw>0 draw-=0.01 else draw=5.99
draw_set_color(c_red)
if floor(draw)=5 draw_text(320,240,"HIGHSCORE: "+string(highscore)+" points")
if floor(draw)=4 draw_text(320,240,"LAST SCORE: "+string(my_score)+" points")
if floor(draw)=3 draw_text(320,240,"PRESS ENTER TO START")
if floor(draw)=2 draw_text(320,240,"GAME BY CACTUS")
if floor(draw)=1 draw_text(320,240,"MUSIC BY JOHN MARWIN")
if floor(draw)=0 draw_text(320,240,"PRESS F1 FOR ONLINE HIGHSCORES")
draw_set_color(c_white)
draw_set_font(font2)
draw_text(320,190,"xWUNG")
//draw_set_color(c_gray)
draw_line(210,225,430,225)
draw_line(210,228,430,228)
draw_set_alpha(1)
}
if alpha<1
{
draw_set_alpha(1-alpha)
draw_set_halign(fa_center)
draw_set_color(make_color_hsv(0,0,150+scoreshake*3))
draw_set_font(font1)
if scoreshake>0 scoreshake-=0.5
draw_text_transformed(320-scoreshake*0.15+random(scoreshake*0.3),16-scoreshake*0.15+random(scoreshake*0.3),string(my_score)+" points",1,1,random(scoreshake*0.25))
draw_set_alpha(1)
draw_set_color(c_white)
}
if combotime>0 combotime-=1 else 
{
if combo>5
{
add_score=100
repeat combo
{
if add_score<10000 add_score=add_score*1.3 else add_score+=2500
}
my_score+=round(add_score/50)*50
my_id=instance_create(x,y,combodraw_obj)
my_id.value=round(add_score/50)*50
scoreshake=30
}
combo=0
}
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
action_webpage(http://h1.ripway.com/cactussoft/xwung/highscore.php);

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
exit
with boss instance_destroy()
with bosspart instance_destroy()
with bossturret instance_destroy()
level+=1
instance_create(320,-180,boss)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
bgm_FadeVol(song,0,2000)
draw_set_alpha(1/120)
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(2000/120)
}

if name="" game_end() else
{
if my_score>highscore
{
url="http://h1.ripway.com/cactussoft/xwung/highscore.php"+"?action=set&&name="+name+"&&score="+string(my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
highscore=my_score
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
sleep(500)
}
}
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---


if name="" 
{
if string_length(keyboard_string)>=1 
{
name=keyboard_string 
my_file=file_text_open_write("profile")
file_text_write_string(my_file,name)
file_text_close(my_file)
}
exit
}

if !instance_exists(player)
{
if my_score>highscore
{
url="http://h1.ripway.com/cactussoft/xwung/highscore.php"+"?action=set&&name="+name+"&&score="+string(my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
highscore=my_score
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
}
instance_create(320,240,player)
instance_create(320,240,sledge)
//instance_create(320,240,duplicate)
with enemy {nodebris=1 instance_destroy()}
with bosspiece {restart=1 instance_destroy()}
sound_play(sound0)
}
// --- end code ---
