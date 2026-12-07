// object objSun (index 7)
// sprite: sprSun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
x=320
y=320
image_yscale=10
image_xscale=10
image_speed=0.1
global.color=make_color_hsv(random(255),random(100),255)
image_blend=make_color_hsv(random(255),random(255),random(100))
global.bloodcolor=make_color_hsv(random(255),255,255)
global.firecolor=make_color_hsv(random(255),255,255)
global.zombiecolor=make_color_hsv(random(255),random(200),255-random(100))
global.miscolor=make_color_hsv(random(255),random(200),255-random(100))
background_color=make_color_hsv(random(255),random(255),random(255))
global.bgcolor=background_color
global.bgcolor2=make_color_hsv(random(255),random(255),random(255))
background_blend[1]=make_color_hsv(random(255),random(50)*round(random(3)),255)
background_blend[0]=merge_color(background_blend[1],c_black,0.1)
if instance_exists(objMission) visible=1
restart=0
my_dir=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
bgm_Play(global.titlesong,1)
global.current=global.titlesong
room=menu
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
if restart=1 exit
if !instance_exists(objPlayer) and !instance_exists(objPlayerEgg)
{
restart=1
bgm_FadeVol(global.current,0,2500)
alarm[0]=160
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
depth=-1
draw_set_color(global.bgcolor2)
draw_rectangle(view_xview[0]-10,472+lengthdir_x(7,my_dir),view_xview[0]+640+10,800,0)
my_dir+=2
if !instance_exists(objPlayer) and !instance_exists(objPlayerEgg)
{
draw_set_color(global.miscolor)
draw_set_font(font0)
draw_text_transformed(view_xview[0]+320,view_yview[0]+40,"GAME OVER#game by cactus / music by algar",2,5,0)
}
else
{
if !instance_exists(objEnemy)
{
if !instance_exists(objPlayer) exit
if objPlayer.next<300 and objPlayer.next>60
{
draw_set_color(global.miscolor)
draw_set_font(font0)
draw_text_transformed(view_xview[0]+320,view_yview[0]+40,"LEVEL CLEAR",2,4,0)
}
}
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if restart=1 exit
if !instance_exists(objPlayer)
{
restart=1
bgm_FadeVol(global.current,0,2500)
alarm[0]=160
}
// --- end code ---
