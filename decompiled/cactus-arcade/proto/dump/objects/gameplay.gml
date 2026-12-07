// object gameplay (index 1)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
d3d_start()
d3d_set_lighting(1)
d3d_set_perspective(1)
d3d_set_culling(1)
draw_x=0
draw_y=0
shake=0
draw_set_color(c_white)
bgseed=0
start=0
get_settings()
global.color=c_red
global.fg_color=make_color_hsv(235,70*global.bwoff,170)
global.birdcolor=make_color_hsv(240,22*global.bwoff,170)
bgm_init()
global.song=bgm_LoadMod("STRAW_loop.xm")
if global.music=1 bgm_Play(global.song,1)
with atmosphere 
{
init_highscore()
background_color=make_color_hsv(32,56,236)
get_names()
}
global.sprite=-1032
global.quit=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if atmosphere.intro_level=1 exit
random_set_seed(bgseed*3)
{
if round(random(80))=1 and instance_exists(player) create_birds() // instance_create(160,-150,ladder)
bgseed+=1
}
exit
randomize()
if !instance_exists(enemy)
{
if !instance_exists(player) {instance_destroy() instance_create(x,y,gameplay) exit}
if frac(level*0.2)=0 
{
create_bigboss(level)
level+=1
}
else
{
random_set_seed(level)
repeat (1+round(random(2)))
{
random_set_seed(level)
createx=random(80)
createy=-50
dir=random(360)
if level<10 chance=floor(random(2)) else chance=floor(random(5))
if chance<2
{
if chance=0
{
create_small_enemy(level,160+createx,createy,0,270+dir)
create_small_enemy(level,160-createx,createy,1,270-dir)
}
if chance=1
{
create_target_enemy(level,160+createx,createy,0,270+dir)
create_target_enemy(level,160-createx,createy,1,270-dir)
}
}
else
{
if chance=2
{
create_laser_enemy(level,160+createx,createy,0,270+dir)
create_laser_enemy(level,160-createx,createy,1,270-dir)
}
if chance=3
{
create_rocket_enemy(level,160+createx,createy,0,270+dir)
create_rocket_enemy(level,160-createx,createy,1,270-dir)
}
if chance=4
{
create_forward_enemy(level,160+createx,createy,0,270+dir)
create_forward_enemy(level,160-createx,createy,1,270-dir)
}
}
level+=1
}
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if shake>0 shake-=0.02
d3d_set_projection(160+draw_x+(-shake*0.5+random(shake)),160+draw_y+(-shake*0.5+random(shake)),300,160,130,0,0,0,1)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
// --- end code ---
