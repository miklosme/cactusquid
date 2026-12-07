// object gameplay (index 4)
// sprite: sprite0
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alpha=1
kills=0
jbfmod_init(3,16)
jbfmod_load_song(1,"SUICIDE_loop.XM")
jbfmod_play_song(1)
jbfmod_set_looping(1)
jbfmod_init_spectrum()
blackalpha=1
h=0
global.ecol1=make_color_hsv(random(255),75,200)
global.ecol2=make_color_hsv(color_get_hue(global.ecol1),155,random(75))
global.pcol1=make_color_hsv(random(255),75,200)
global.pcol2=make_color_hsv(color_get_hue(global.pcol1),155,random(75))
global.lcol=make_color_hsv(random(255),random(155),255)
global.bgcol=make_color_hsv(random(255),random(255),255)

global.pecol1=global.ecol1
global.pecol2=global.ecol2
global.ppcol1=global.pcol1
global.ppcol2=global.pcol2
global.plcol=global.lcol
global.pbgcol=global.bgcol
amount=1

global.the_ecol1=merge_color(global.ecol1,global.pecol1,amount)
global.the_ecol2=merge_color(global.ecol2,global.pecol2,amount)
global.the_pcol1=merge_color(global.pcol1,global.ppcol1,amount)
global.the_pcol2=merge_color(global.pcol2,global.ppcol2,amount)
global.the_lcol=merge_color(global.lcol,global.plcol,amount)
global.the_bgcol=merge_color(global.bgcol,global.pbgcol,amount)
bass=0

level=0
v=255
init_highscore()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(100-level))=1 or !instance_exists(enemy) instance_create(random(640),-100,enemy)

global.the_ecol1=merge_color(global.ecol1,global.pecol1,amount)
global.the_ecol2=merge_color(global.ecol2,global.pecol2,amount)
global.the_pcol1=merge_color(global.pcol1,global.ppcol1,amount)
global.the_pcol2=merge_color(global.pcol2,global.ppcol2,amount)
global.the_lcol=merge_color(global.lcol,global.plcol,amount)
global.the_bgcol=merge_color(global.bgcol,global.pbgcol,amount)
if amount<1 amount+=0.01
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
bass=0
i=0
repeat 64
{
bass+=jbfmod_get_spectrum(i)
i+=1
}
bass=bass*0.4
background_color=make_color_hsv(color_get_hue(global.the_bgcol),55+bass*20,55+bass*20)
if round(random(50-bass))=1 or round(random(50))=1 instance_create(random(640),500,bubble)

draw_set_color(c_white)
if !instance_exists(player) and !instance_exists(player_piece)
{
if alpha<1 alpha+=0.01
}
else
{
if alpha>0 alpha-=0.05
}
if alpha>0
{
draw_set_alpha(alpha)
draw_set_halign(fa_center)
draw_set_font(font0)
draw_text(320,200,"SILENT CHAIN")
draw_set_alpha(alpha*0.2) 
draw_rectangle(0,190,640,193,0)
draw_rectangle(0,195,640,290,0)
draw_rectangle(0,292,640,295,0)
}
draw_set_font(font1)
draw_set_alpha((1-alpha)*0.2)
draw_rectangle(0,440,640,460,0)
draw_set_alpha(1-alpha)
draw_text(320,442,"HIGHSCORE:"+string(global.highscore)+"   SCORE:"+string(kills))
draw_set_alpha(1)
if blackalpha>0
{
draw_set_alpha(blackalpha)
draw_set_color(c_black)
draw_rectangle(0,0,650,480,0)
draw_set_alpha(1)
blackalpha-=0.01
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if !instance_exists(player_piece)
{
if kills>global.highscore send_highscore()
}
jbfmod_close_spectrum()
draw_set_alpha(0.012)
draw_set_color(c_black)
repeat (120)
{
draw_rectangle(0,0,641,481,0)
if v>0 jbfmod_set_master_volume(v)
v-=2.55
screen_refresh()
sleep(20)
}
jbfmod_stop_song()
jbfmod_close()
sleep(500)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(player_piece) exit
if !instance_exists(player)
{
with enemy 
{
spike.speed=size*3 spike.anglespeed=0 spike.direction=spike.image_angle 
start_size=size
while size>0
{
my_size=random(start_size)
my_id=instance_create(x-random(size/2)+random(size),y-random(size/2)+random(size),splat)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(3)
my_id.size=my_size
my_id.color1=color1
my_id.color2=color2
size-=my_size*0.2
}
instance_destroy()
}
if kills>global.highscore send_highscore()
kills=0
instance_create(320,380,player)
global.ecol1=make_color_hsv(random(255),75,200)
global.ecol2=make_color_hsv(color_get_hue(global.ecol1),155,random(75))
global.pcol1=make_color_hsv(random(255),75,200)
global.pcol2=make_color_hsv(color_get_hue(global.pcol1),155,random(75))
global.lcol=make_color_hsv(random(255),random(155),255)
global.bgcol=make_color_hsv(random(255),random(255),255)
global.pecol1=global.ecol1
global.pecol2=global.ecol2
global.ppcol1=global.pcol1
global.ppcol2=global.pcol2
global.plcol=global.lcol
global.pbgcol=global.bgcol
level=0
}
// --- end code ---
