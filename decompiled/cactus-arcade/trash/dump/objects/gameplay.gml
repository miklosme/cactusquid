// object gameplay (index 6)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
level=2
bgm_Init()
song=bgm_LoadMod("p200.it")
bgm_Play(song,1)
god=0
time=0
execute_string("font=font"+string(floor(random(8))))
myscore=0
alpha=0.1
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
hreload=300
myplayer=player1
shake=0
randomon=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if !instance_exists(enemy) 
{
if level=50 or level=100 or level=150 or level=200 {create_god() exit}
if level>10 and frac(level*0.25)=0 
{
if frac(level*0.2)=0 flower_create() else big_enemy_create()
} else generate_enemies()
}
if time>0 time-=1 else 
{
with player 
{
instance_destroy()
repeat (25)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=3
}
explode()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha<0.1 {if !instance_exists(player) alpha+=0.0001 else alpha+=0.005}
if view_enabled=0 draw_set_alpha(alpha)
draw_set_color(c_black)
if instance_exists(player1) 
{
if player1.image_speed>=0.75 draw_set_color(c_yellow)
hreload=452
}
if instance_exists(player2) 
{
hreload=452
if player2.amount>=0.65 draw_set_color(c_yellow)
}
draw_rectangle(0,0,640,480,0)
draw_set_alpha(0.5)
if round(random(16))<2 and alpha=0.1
{
color1=make_color_hsv(random(255),random(255),random(100))
color2=make_color_hsv(random(255),random(255),random(100))
color3=make_color_hsv(random(255),random(255),random(100))
color4=make_color_hsv(random(255),random(255),random(100))
draw_rectangle_color(0,0,640,480,color1,color2,color3,color4,0)
}
draw_set_alpha(1)
if !instance_exists(player)
{
if name="" nothing=1 else
{
if round(random(4))=1 execute_string("font=font"+string(floor(random(8))))
draw_set_font(font)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_color(c_red)
draw_text_transformed(320-3+random(6),240-3+random(6),"BURN#THE#TRASH!",1+random(0.005),1+random(0.005),-1+random(2))
draw_set_valign(fa_top)
draw_set_halign(fa_left)
}
}

if name=""
{
draw_set_color(c_red)
keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,12)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font10)
draw_text_transformed(320-2+random(4),240-2+random(4),"ENTER NAME:#"+keyboard_string,1+random(0.005),1+random(0.005),-1+random(2))
draw_set_valign(fa_top)
draw_set_halign(fa_left)
}

if time>0
{
minute=floor(time/3600)
second=time
while second>3600 second-=3600
if second>0 second=floor(second/60) else second=0
if minute>9 draw_time=string(minute) else draw_time="0"+string(minute)
draw_time+=":"
if second>9 draw_time+=string(second) else draw_time+="0"+string(second)
}
else draw_time="00:00"
draw_score="S:"
repeat 12-string_length(string(myscore)) draw_score+="0"
draw_score+=string(myscore)
draw_hscore="HS:"
repeat 11-string_length(string(highscore)) draw_hscore+="0"
draw_hscore+=string(highscore)
draw_set_color(c_red)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font8)
draw_text_transformed(320-3+random(6),48-3+random(6),draw_time,1+random(0.1),1+random(0.1),-2+random(4))
draw_set_font(font9)
draw_set_color(c_gray)
draw_set_alpha(0.2+random(0.8))
if hreload>450 draw_text_transformed(320-1+random(2),76-1+random(2),draw_score,1+random(0.02),1+random(0.02),-1+random(2)) 
if hreload<450 and hreload>300 draw_text_transformed(320-1+random(2),76-1+random(2),draw_hscore,1+random(0.02),1+random(0.02),-1+random(2))
if hreload<301 and hreload>200 {if view_enabled=0 draw_text_transformed(320-1+random(2),76-1+random(2),"F1=CLEARSCREEN",1+random(0.02),1+random(0.02),-1+random(2)) else draw_text_transformed(320-1+random(2),76-1+random(2),"F1=MOTION/BLUR",1+random(0.02),1+random(0.02),-1+random(2))}
if hreload<201 and hreload>100 draw_text_transformed(320-1+random(2),76-1+random(2),"F2=SCORE/TABLE",1+random(0.02),1+random(0.02),-1+random(2))
if hreload<101 {if randomon=0 draw_text_transformed(320-1+random(2),76-1+random(2),"F3=RANDOM/MODE",1+random(0.02),1+random(0.02),-1+random(2)) else draw_text_transformed(320-1+random(2),76-1+random(2),"F3=NORMAL/MODE",1+random(0.02),1+random(0.02),-1+random(2))} 
draw_set_alpha(1)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
if hreload>0 hreload-=1 else hreload=450
if shake>0 shake-=0.25
view_xview[0]=random(shake)
view_wview[0]=640-view_xview[0]*2
view_yview[0]=random(shake)
view_hview[0]=480-view_yview[0]*2
view_angle[0]=-shake*0.25+random(shake*0.5)
// --- end code ---

// ===== EVENT: keypress F3 (type=9, subtype=114) =====
// --- code action ---
if randomon=1 randomon=0 else randomon=1
// --- end code ---

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
action_webpage(http://h1.ripway.com/cactussoft/trash/highscore.php);

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if view_enabled=0 view_enabled=1 else view_enabled=0
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if instance_exists(player) 
{
with player 
{
repeat (3)
{
my_id=instance_create(x,y,smoke)
my_id.direction=random(360)
my_id.speed=1+random(2)
}
instance_destroy()
explode()
}
exit}
if name="" game_end() else
{
if myscore>highscore
{
url="http://h1.ripway.com/cactussoft/trash/highscore.php"+"?action=set&&name="+name+"&&score="+string(myscore)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
highscore=myscore
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
}
bgm_FadeVol(song,0,2000)
repeat (90)
{
draw_set_alpha(0.0125)
draw_set_color(c_black)
draw_rectangle(0,0,641,481,0)
screen_refresh()
sleep(34)
}
game_end()
}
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
if myscore>highscore
{
url="http://h1.ripway.com/cactussoft/trash/highscore.php"+"?action=set&&name="+name+"&&score="+string(myscore)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
highscore=myscore
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
}
if !instance_exists(player) {instance_create(320,400,myplayer) time=10800 myscore=0}
// --- end code ---
