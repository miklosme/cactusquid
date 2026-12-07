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
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha<0.1 {if !instance_exists(player) alpha+=0.0001 else alpha+=0.005}
draw_set_alpha(alpha)
draw_set_color(c_black)
if instance_exists(player) 
{
if player.image_speed>=0.75 draw_set_color(c_yellow)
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
if round(random(4))=1 execute_string("font=font"+string(floor(random(8))))
draw_set_font(font)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_color(c_red)
draw_text_transformed(320-3+random(6),240-3+random(6),"BURN#THE#TRASH!",1+random(0.005),1+random(0.005),-1+random(2))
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
draw_score=""
repeat 14-string_length(string(myscore)) draw_score+="0"
draw_score+=string(myscore)
draw_set_color(c_red)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_font(font8)
draw_text_transformed(320-3+random(6),48-3+random(6),draw_time,1+random(0.1),1+random(0.1),-2+random(4))
draw_set_font(font9)
draw_set_color(c_gray)
draw_set_alpha(0.2+random(0.8))
draw_text_transformed(320-1+random(2),76-1+random(2),draw_score,1+random(0.02),1+random(0.02),-1+random(2))
draw_set_alpha(1)
draw_set_valign(fa_top)
draw_set_halign(fa_left)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player) {instance_create(320,400,player) time=6000 myscore=0}
// --- end code ---
