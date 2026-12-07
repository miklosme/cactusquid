// object gameplay (index 5)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
level=0
my_score=0
merge=0
on=0
create_letters()
sdir=180
bgm_Init()
song=bgm_LoadMod("0some.it")
bgm_Play(song,1)
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) {if reload=0 {reload=20 my_id=instance_create(320,240,dead) my_id.image_blend=make_color_hsv(random(255),255,255) my_id.image_angle=random(360) my_id.image_xscale=0.1+random(0.2) my_id.image_yscale=0.1random(0.2)} else reload-=1 exit}
if round(random(100))=2
{
number=1+random(level*2)
if number>15 number=15
xscale=0.5+random(1.5)
my_id=-1
dir=random(360)
start_x=320+lengthdir_x(600,dir)
start_y=240+lengthdir_y(600,dir)
repeat number
{
temp=my_id
my_id=instance_create(start_x,start_y,snake)
my_id.my_id=temp
my_id.image_xscale=xscale
my_id.image_yscale=0.5+random(xscale-0.5)
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
with bullet draw_sprite_ext(sprite_index,image_index,x,y,0.5+width*0.05,0.5+width*0.05,image_angle,c_red,1)
if on>0 on-=0.05
}
else
{
if on<1 on+=0.05
}
if on>0
{
draw_set_color(c_white)
draw_rectangle(mouse_x-15*on,mouse_y-2*on,mouse_x+15*on,mouse_y+2,0)
draw_rectangle(mouse_x-2*on,mouse_y-15*on,mouse_x+2*on,mouse_y+15*on,0)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if !instance_exists(player)
{
if my_score>global.highscore save_score()
bgm_FadeVol(song,0,2000)
draw_set_alpha(0.08)
draw_set_color(c_black)
repeat (200)
{
draw_rectangle(-1,-1,641,481,0)
screen_refresh()
sleep(10)
}
bgm_close()
sleep(1000)
game_end()
}
else {with player instance_destroy()}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player)
{
if my_score>global.highscore save_score()
with enemy {instance_destroy()}
level=0
my_score=0
instance_create(320,240,player)
}
// --- end code ---
