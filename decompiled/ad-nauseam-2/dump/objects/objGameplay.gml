// object objGameplay (index 3)
// sprite: sprTitle
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
set_automatic_draw(false);
b=surface_create(room_width,room_height);
if(!surface_exists(b))
instance_destroy();
frames=10;
distance=0;
bgm_Init()
song=bgm_LoadMod("trackthepattern.mod")
bgm_Play(song,1)
level=0
bg_dir=0
repeat (10)
{
instance_create(random(640),random(480),objBgThing)
}
x=320
y=180
image_alpha=0
image_speed=0.15
bg_flash=0
stage=0
amount=1
my_color=c_white
color2=c_white
global.add=0
global.gameover=0
global.easy=0
global.restart=0
global.time=0
global.invincible=0
global.safe=1
global.surfson=1
global.shakeon=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.restart=0
if global.invincible>0 global.invincible-=1
if instance_exists(objPlayer) {global.time+=1+global.easy}
if global.gameover=0 sprite_index=sprTitle else sprite_index=sprGameOver
if level<21
{
if stage>0 amount=0
stage=0
if amount<1 amount+=0.01
background_color=merge_color(c_white,make_color_hsv(180,50+lengthdir_x(15,bg_dir),50+lengthdir_x(15,bg_dir)),amount)
image_blend=merge_color(c_black,c_white,amount)
}
if level>20 and level<41
{
if stage=0 {amount=0 color2=background_color}
stage=1
background_color=merge_color(color2,c_white,amount)
if amount<1 amount+=0.025
image_blend=merge_color(c_white,c_black,amount)
}
if level>40
{
if stage=1 {amount=0 color2=background_color}
stage=2
background_color=merge_color(color2,make_color_hsv(230,80,255),amount)
if amount<1 amount+=0.025
image_blend=merge_color(background_color,c_white,amount)
}


if round(random(3))=2 image_angle=-2+random(4)
if bg_dir<360 bg_dir+=5 else bg_dir=0
if global.surfson=1
{
surface_set_target(b);
screen_redraw();
if(distance>0)
{
draw_radial_blur(distance,global.hitx,global.hity,frames);
}
surface_reset_target();
}


//draw_clear(c_black);
//d3d_transform_set_scaling(window_get_region_width()/display_get_width(),window_get_region_height()/display_get_height(),0)
if global.surfson=1
{
draw_surface_ext(b,0,0,1,1,0,c_white,1)
if(distance>0)
draw_radial_blur(distance,global.hitx,global.hity,frames);

//d3d_transform_set_identity();
screen_refresh();
}
if distance>0 
{
distance-=2
if global.shakeon=1
{
view_wview[0]=640-random(distance)
view_xview[0]=(640-view_wview[0])*0.5
view_hview[0]=480-random(distance)
view_yview[0]=(480-view_hview[0])*0.5
view_angle[0]=random(distance*0.1)
draw_set_blend_mode(bm_subtract)
draw_circle_color(global.hitx,global.hity,800,c_black,make_color_hsv(0,0,distance),0)
draw_set_blend_mode(bm_normal)
}
}
else distance=0
if !instance_exists(objPlayer) 
{
if round(random(80))=2 {bg_flash=round(random(0.9)) if bg_flash=0 {with objBgThing image_blend=merge_color(background_color,c_white,random(0.1))}}
if bg_flash=1
{
with objBgThing
{
if objGameplay.level<21 image_blend=make_color_hsv(180,random(50),random(255))
if objGameplay.level>20 and objGameplay.level<41 image_blend=make_color_hsv(random(50),random(255),255)
if objGameplay.level>40 image_blend=merge_color(background_color,c_white,random(1))
}
}
if image_alpha<1 {image_alpha+=0.05 visible=1}
//kill segments
with objSegment
{
if round(random(100))=2
{
objGameplay.distance=20
global.hitx=x
global.hity=y
sound_play(sndExplosion1)
instance_destroy()
repeat (3)
{
instance_create(x+lengthdir_x(32*image_xscale,image_angle)-24+random(48),y+lengthdir_y(32*image_xscale,image_angle)-24+random(48),objExplosion)
}
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<200 motion_add(point_direction(global.hitx,global.hity,x,y),(200-dist)*0.05)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<200 motion_add(point_direction(global.hitx,global.hity,x,y),(200-dist)*0.05)
}
my_x=x+lengthdir_x(32*image_xscale,image_angle)
my_y=y+lengthdir_y(32*image_xscale,image_angle)
repeat (10) 
{
my_id=instance_create(my_x-24+random(48),my_y-24+random(48),objDebris)
my_id.direction=point_direction(my_x,my_y,my_id.x,my_id.y)
my_id.speed=random(4)
my_id.image_blend=image_blend
}
}
}
//kill enemies
with objEnemy
{
if round(random(100))=2
{
instance_destroy()
objGameplay.distance=50
sound_play(sndBigexplosion1)
sound_play(sndBigexplosion2)
global.hitx=x
global.hity=y
repeat (12)
{
my_id=instance_create(x-24+random(48),y-24+random(48),objExplosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=my_id.speed*3
}
with objSegment
{
if !instance_exists(master)
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<300 motion_add(point_direction(global.hitx,global.hity,x,y),(300-dist)*0.05)
}
}
with objDebris
{
dist=point_distance(x,y,global.hitx,global.hity)
if dist<400 motion_add(point_direction(global.hitx,global.hity,x,y),(400-dist)*0.05)
}
my_x=x
my_y=y
repeat (24) 
{
my_id=instance_create(my_x-48+random(96),my_y-48+random(96),objDebris)
my_id.direction=point_direction(my_x,my_y,my_id.x,my_id.y)
my_id.speed=6+random(6)
my_id.image_blend=image_blend
}
}
}
exit
}
if image_alpha>0 image_alpha-=0.1 else visible=0
if !instance_exists(objEnemy) and !instance_exists(objCenterShot) and !instance_exists(objBoss)
{
level+=1
if level<21
{
type1=choose(objEnemy1,objEnemy2,objEnemy3,objEnemy4,objEnemy5)
type2=choose(objEnemy1,objEnemy2,objEnemy3,objEnemy4,objEnemy5)
my_x=72+random(180)
my_id=instance_create(320-my_x,-100,type1)
my_id=instance_create(320+my_x,-100,type2)
}
if level>20 and level<41
{
type1=choose(objAscii1,objAscii2,objAscii3,objAscii4,objAscii5)
my_x=72+random(180)
dir=-45+random(90)
if type1=objAscii1
{
my_id=instance_create(320-my_x,-100,type1)
my_id.direction=270+dir
my_id.speed=10
my_id=instance_create(320+my_x,-100,type1)
my_id.direction=270-dir
my_id.speed=10
}
else
{
my_id=instance_create(320-my_x,-100,type1)
my_id=instance_create(320+my_x,-100,type1)
}
}
if level=41 {if global.safe=0 instance_create(320,960,objPorn1) else instance_create(320,960,objFace1)}
if level=42 {if global.safe=0 instance_create(320,-400,objPorn2) else instance_create(320,-400,objFace2)}

}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if global.gameover=0
{
if global.easy=1 sprite=sprEasy else sprite=sprHard
draw_sprite_ext(sprite,image_index,x,y+64,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
// --- end code ---

// ===== EVENT: keypress F3 (type=9, subtype=114) =====
// --- code action ---
if global.shakeon=1 global.shakeon=0 else global.shakeon=1
// --- end code ---

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
// --- code action ---
if global.surfson=1 global.surfson=0 else global.surfson=1
set_automatic_draw(1-global.surfson)
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
exit
if instance_exists(objPlayer) exit
if global.safe=1 global.safe=0 else global.safe=1
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if instance_exists(objPlayer) or image_alpha<1 exit
if global.easy=0 global.easy=1 else global.easy=0
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if instance_exists(objPlayer) or image_alpha<1 exit
if global.easy=0 global.easy=1 else global.easy=0
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(objPlayer) or image_alpha<1 exit
if global.easy=0 global.easy=1 else global.easy=0
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if instance_exists(objPlayer) or image_alpha<1 exit
if global.easy=0 global.easy=1 else global.easy=0
sound_play(sndSelect)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if instance_exists(objPlayer)
{
global.restart=1
global.hitx=objPlayer.x 
global.hity=objPlayer.y 
objGameplay.distance=20 
sound_play(sndBigexplosion1) 
sound_play(sndBigexplosion2) 
with objPlayer 
{
repeat (10) 
{
my_id=instance_create(x-20+random(40),y-20+random(40),objExplosion) 
my_id.direction=point_direction(objPlayer.x,objPlayer.y,my_id.x,my_id.y) 
my_id.speed=random(4)
}  
instance_destroy()
}
exit
}
if global.time<global.besttime and global.gameover=1
{
url="http://h1.ripway.com/cactussoft/adnauseam/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(round(global.time/60))
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.besttime=global.time
my_file=file_text_open_write("times")
file_text_write_string(my_file,string(global.besttime))
file_text_close(my_file)
}
bgm_FadeVol(song,0,2000)
draw_set_alpha(0.01)
draw_set_color(c_black)
repeat (400)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(5)
}
bgm_Stop()
bgm_close()
sleep(1000)
game_end()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(objBoss) exit
if global.time<global.besttime and global.gameover=1
{
url="http://h1.ripway.com/cactussoft/adnauseam/highscore.php"+"?action=set&&name="+global.name+"&&score="+string(round(global.time/60))
string_replace_all(url," ","%20")
//call the file
download_file(url,"result.txt")
global.besttime=global.time
my_file=file_text_open_write("times")
file_text_write_string(my_file,string(global.besttime))
file_text_close(my_file)
}
if !instance_exists(objPlayer)
{
if global.gameover=1 bgm_FadeVol(song,100,3000)
instance_create(320,400,objPlayer2)
level=0
global.add=0
global.invincible=100
global.gameover=0
global.restart=0
global.time=0
}
// --- end code ---
