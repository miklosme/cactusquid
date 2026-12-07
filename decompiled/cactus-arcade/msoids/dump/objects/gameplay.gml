// object gameplay (index 7)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=15
background_color=make_color_hsv(random(255),random(255),random(255))
cometcolor=make_color_hsv(random(255),random(255),random(255))
textcolor1=make_color_hsv(random(255),random(255),255)
size=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if global.name="" exit
if !instance_exists(tank) and !instance_exists(cn_piece)
{
if reload>0 reload-=1 else 
{
with comet
{
instance_destroy()
my_id=instance_create(x,y,explosion)
my_id.xspace=image_xscale*100
my_id.yspace=image_yscale*100
}
sound_play(sound0)
room_restart()
}
}
// --- end code ---

// ===== EVENT: keyboard space (type=5, subtype=32) =====
// --- code action ---
background_color=make_color_hsv(random(255),random(255),random(255))
cometcolor=make_color_hsv(random(255),random(255),random(255))
textcolor1=make_color_hsv(random(255),random(255),255)
with tank
{
color1=make_color_hsv(random(255),random(255),50+random(215))
color2=make_color_hsv(random(255),random(255),100+random(155))
}
// --- end code ---

// ===== EVENT: other game_start (type=7, subtype=2) =====
// --- code action ---
jbfmod_init(3,16)
jbfmod_load_song(1,"test.xm")
jbfmod_play_song(1)
jbfmod_set_looping(1)
global.name=""
keyboard_string=""
if file_exists("profile")
{
my_file=file_text_open_read("profile")
global.name=file_text_read_string(my_file)
global.name=string_copy(global.name,1,12)
file_text_close(my_file)
}
else {reload=0 with cn_piece instance_destroy()}

if !file_exists("highscore")
{
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,"0")
global.highscore=0
file_text_close(my_file)
}
else
{
my_file=file_text_open_read("highscore")
global.highscore=file_text_read_real(my_file)
file_text_close(my_file)
}
global.my_score=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if global.name=""
{
draw_set_color(make_color_hsv(random(255),random(255),255))
keyboard_string=string_replace_all(keyboard_string,"#","")
if string_length(keyboard_string)>12 keyboard_string=string_copy(keyboard_string,1,12)
draw_text_paint_size(320-string_length("enter name")*16,180,"ENTER NAME:",2,1)
draw_text_paint_size(320-string_length(keyboard_string)*16,220,keyboard_string,2,1)
exit
}

if !instance_exists(tank) 
{
if size<1 size+=0.05
draw_set_color(make_color_hsv(random(255),random(255),255)) draw_text_paint_size(320-string_length("PRESS ENTER")*(16*size),290,"PRESS ENTER",3,size)
draw_text_paint(320-string_length("HS "+string(global.highscore))*16,430,"HS "+string(global.highscore),3)
}
else
{
draw_set_color(make_color_hsv(random(255),random(255),255)) draw_text_paint(320-string_length("S "+string(global.my_score))*16,430,"S "+string(global.my_score),3)
if size>0 {size-=0.1 draw_text_paint_size(320-string_length("PRESS ENTER")*(16*size),290,"PRESS ENTER",3,size)}
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
jbfmod_stop_song(1)
jbfmod_close()
display_reset()
sleep(100)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(tank) exit
if global.name="" 
{
if string_length(keyboard_string)>=1 
{
global.name=keyboard_string 
my_file=file_text_open_write("profile")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
}
exit
}
if global.my_score>global.highscore
{
url="http://h1.ripway.com/cactussoft/msoids/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(global.my_score)
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.highscore=global.my_score
file_delete("highscore")
my_file=file_text_open_write("highscore")
file_text_write_string(my_file,string(global.highscore))
file_text_close(my_file)
}
with cn_piece {direction=point_direction(320,240,x,y) speed=24}
instance_create(320,240,tank)
global.my_score=0
// --- end code ---
