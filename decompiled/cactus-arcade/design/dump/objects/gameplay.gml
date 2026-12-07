// object gameplay (index 9)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-8 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
/*instance_create(320,240,p1)
instance_create(320,240,p2)*/
blow=0
jbfmod_init(3,16)
jbfmod_load_song(1,"noiqfixed.xm")
jbfmod_play_song(1)
my_score=0
x1=320
x2=320
y1=240
y2=240
time=0
the_score=0
rate=0
shots=0
hits=0
if file_exists("controls.dat")
{
my_file=file_text_open_read("controls.dat")
highscore=file_text_read_string(my_file)
highscore=real(highscore)
file_text_close(my_file)
}
else
{
my_file=file_text_open_write("controls.dat")
file_text_write_string(my_file,"0")
highscore=0
file_text_close(my_file)
}
my_text[0]="THE DESIGN"
my_text[1]="THE DESIGN"
my_text[2]="THE DESIGN"
my_text[3]="THE DESIGN"
my_text[4]="GAME BY CACTUS"
my_text[5]="MUSIC BY JOHN MARWIN"
text=0
help=0
help_text=" CONTROLS - green##_$left==leftArrow#_$right==rightArrow#_$up==upArrow#_$down==downArrow## CONTROLS - yellow##_$left==keyA#_$right==keyD#_$up==keyW#_$down==keyS##_$shoot==keySpace##_$start==keyEnter#_$stopMusic==keyF2##_$tip:'shoot sources#in white'"
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if the_score>highscore 
{
highscore=the_score
my_file=file_text_open_write("controls.dat")
file_text_write_string(my_file,string(highscore))
file_text_close(my_file)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if my_score<the_score my_score+=2
if blow=1 {sound_play(sound0) blow=0}
if !instance_exists(obj_p) exit
if round(random(150))=1 instance_create(round(random(640)),-32,enemy1)
time+=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if hits>0 and shots>0 rate=hits/shots
if text<599 text+=1 else text=0
draw_set_color(c_gray)
draw_set_font(font0)
draw_text(8,335,my_text[floor(text/100)])
draw_line(0,345,180,345)
draw_text(80,350,"_$score="+string(my_score)+"#_$hscore="+string(highscore)+"#_$time="+string(time)+"#_$x1="+string(x1)+"#_$y1="+string(y1)+"#_$x2="+string(x2)+"#_$y2="+string(y2)+"#_$source="+string(instance_number(enemy))+"#_$shots="+string(shots)+"#_$hits="+string(hits)+"#_$rate="+string(rate))
draw_line(360,48,641,48)
if help=0 draw_text(368,38,"HOW TO PLAY - press F1 to show") else draw_text(368,38,"HOW TO PLAY - press F1 to hide")
if help=1 draw_text(447,53,help_text)
// --- end code ---

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
// --- code action ---
jbfmod_stop_song(1)
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if help=0 help=1 else help=0
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(obj_p)
{

with enemy 
{
gameplay.blow=1
instance_destroy() repeat(16) instance_create(x-48+random(96),y-48+random(96),glim)
start_x=x
start_y=y
if round(random(1))=1
{
instance_create(x,y,cross)
repeat (abs(dead_p1.x-x)/8)
{
my_id=instance_create(start_x,y,dot)
my_id.image_xscale=6
if dead_p1.x>x start_x+=8 else start_x-=8
}
repeat (abs(dead_p1.y-y)/8)
{
my_id=instance_create(dead_p1.x,start_y,dot)
my_id.image_yscale=6
if dead_p1.y>y start_y+=8 else start_y-=8
}
}
else
{
instance_create(x,y,cross)
repeat (abs(dead_p2.x-x)/8)
{
my_id=instance_create(start_x,dead_p2.y,dot)
my_id.image_xscale=6
if dead_p2.x>x start_x+=8 else start_x-=8
}
repeat (abs(dead_p2.y-y)/8)
{
my_id=instance_create(x,start_y,dot)
my_id.image_yscale=6
if dead_p2.y>y start_y+=8 else start_y-=8
} 
}
}
instance_create(320,240,p1)
instance_create(320,240,p2)
if instance_exists(dead_p1)
{
instance_create(dead_p1.x,dead_p1.y,cross)
instance_create(dead_p2.x,dead_p2.y,cross)
with dead_p1 instance_destroy()
with dead_p2 instance_destroy()
}
my_score=0
time=0
the_score=0
rate=0
shots=0
hits=0
}
// --- end code ---
