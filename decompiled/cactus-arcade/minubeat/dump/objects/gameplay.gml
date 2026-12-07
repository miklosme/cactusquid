// object gameplay (index 2)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=20
shoot=0
step=0
restart=0
level=0
bossfight=0
my_y1=-100
my_y2=-100
my_y3=-400
draw_x=0
draw_y=0
initgame()
alpha=0
global.my_score=0
global.vol=1
global.inverted=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
rythm() 
if restart=1
{
global.my_score=0
level=0
bossfight=0
restart=0
sound_play(pow)
with enemy
{
repeat (24)
{
my_id=instance_create(x-sprite_width*0.5+random(sprite_width),y-sprite_height*0.5+random(sprite_height),explosion)
my_id.direction=point_direction(x,y,my_id.x,my_id.y)
my_id.speed=random(4)
}
instance_destroy()
}
with ebullet {instance_destroy() my_id=instance_create(x,y,explosion) my_id.sprite_index=exp1}
instance_create(320,340,player)
}
if level>100 and bossfight=0
{
if instance_exists(enemy) exit
bossfight=1
instance_create(320,-200,boss)
}
if !instance_exists(player) or level>100 exit
if instance_number(enemy)=0
{
random_set_seed(level)
level+=9
chance=floor(random(4))
if chance=0
{
my_x=random(180)
my_id=instance_create(320-my_x,-64,enemy1)
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy1)
my_id.vspeed=8
}
if chance=1
{
my_x=96+random(120)
my_y=100+random(200)
my_id=instance_create(-100,100+my_x,enemy4)
my_id.my_y=my_y
my_id=instance_create(740,100+my_x,enemy4)
my_id.my_y=my_y
}
if chance=2
{
my_x=96+random(180)
my_y=100+random(200)
my_id=instance_create(320-my_x,-64,enemy2)
my_id.my_y=my_y
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy2)
my_id.vspeed=8
my_id.my_y=my_y
}
if chance=3
{
my_x=96+random(180)
my_y=100+random(200)
my_id=instance_create(320-my_x,-64,enemy3)
my_id.my_y=my_y
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy3)
my_id.vspeed=8
my_id.my_y=my_y
}
}
else
{
random_set_seed(level)
if step=1 and round(random(1)) and instance_number(enemy)<4
{
random_set_seed(level)
level+=9
chance=floor(random(4))
if chance=0
{
my_x=random(180)
my_id=instance_create(320-my_x,-64,enemy1)
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy1)
my_id.vspeed=8
}
if chance=1
{
my_x=96+random(120)
my_y=100+random(200)
my_id=instance_create(-100,100+my_x,enemy4)
my_id.my_y=my_y
my_id=instance_create(740,100+my_x,enemy4)
my_id.my_y=my_y
}
if chance=2
{
my_x=96+random(180)
my_y=100+random(200)
my_id=instance_create(320-my_x,-64,enemy2)
my_id.my_y=my_y
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy2)
my_id.vspeed=8
my_id.my_y=my_y
}
if chance=3
{
my_x=96+random(180)
my_y=100+random(200)
my_id=instance_create(320-my_x,-64,enemy3)
my_id.my_y=my_y
my_id.vspeed=8
my_id=instance_create(320+my_x,-64,enemy3)
my_id.vspeed=8
my_id.my_y=my_y
}
}
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if shoot>0 shoot-=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with explosion
{
draw_sprite_ext(sprite_index,1+global.inverted*2,x+draw_x,y+draw_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
}
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(20))=2 draw_x=0
if round(random(20))=2 draw_y=0
if !instance_exists(player) and string_length(global.name)>0 {if my_y1<160 my_y1+=12} else {if my_y1>-100 my_y1-=12}
if !instance_exists(boss) and bossfight=1 and instance_exists(player) {player.speed=0 if my_y2<160 my_y2+=12} else {if my_y2>-100 my_y2-=12}
if my_y1>-100 
{
draw_set_font(font0)
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(320+draw_x,my_y1-1+draw_y,"MINUBEAT")
draw_text(320+draw_x,my_y1+1+draw_y,"MINUBEAT")
draw_text(321+draw_x,my_y1+draw_y,"MINUBEAT")
draw_text(319+draw_x,my_y1+draw_y,"MINUBEAT")
if global.inverted=0 draw_set_color(c_white) else draw_set_color(c_black)
draw_text(320+draw_x,my_y1+draw_y,"MINUBEAT")
}
if my_y2>-100
{
draw_set_font(font0)
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(320+draw_x,my_y2-1+draw_y,"GAMOVER")
draw_text(320+draw_x,my_y2+1+draw_y,"GAMOVER")
draw_text(321+draw_x,my_y2+draw_y,"GAMOVER")
draw_text(319+draw_x,my_y2+draw_y,"GAMOVER")
if global.inverted=0 draw_set_color(c_white) else draw_set_color(c_black)
draw_text(320+draw_x,my_y2+draw_y,"GAMOVER")

draw_set_font(font1)
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(320+draw_x,my_y2-1+60+draw_y,"SCORE:"+string(global.my_score))
draw_text(320+draw_x,my_y2+1+60+draw_y,"SCORE:"+string(global.my_score))
draw_text(321+draw_x,my_y2+60+draw_y,"SCORE:"+string(global.my_score))
draw_text(319+draw_x,my_y2+60+draw_y,"SCORE:"+string(global.my_score))
if global.inverted=0 draw_set_color(c_white) else draw_set_color(c_black)
draw_text(320+draw_x,my_y2+60+draw_y,"SCORE:"+string(global.my_score))
}
if string_length(global.name)=0
{
if my_y3<160 my_y3+=12
string_lettersdigits(keyboard_string)
if string_length(keyboard_string)>14 keyboard_string=string_copy(keyboard_string,1,14)
draw_set_font(font1)
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(320+draw_x,my_y3-1+draw_y,"ENTER NAME:#"+keyboard_string+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
draw_text(320+draw_x,my_y3+1+draw_y,"ENTER NAME:#"+keyboard_string+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
draw_text(321+draw_x,my_y3+draw_y,"ENTER NAME:#"+keyboard_string+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
draw_text(319+draw_x,my_y3+draw_y,"ENTER NAME:#"+keyboard_string+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
if global.inverted=0 draw_set_color(c_white) else draw_set_color(c_black)
draw_text(320+draw_x,my_y3+draw_y,"ENTER NAME:#"+keyboard_string+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
}
if my_y3>-400 and string_length(global.name)>0
{
my_y3-=12
draw_set_font(font1)
if global.inverted=0 draw_set_color(c_black) else draw_set_color(c_white)
draw_set_halign(fa_center)
draw_text(320+draw_x,my_y3-1+draw_y,"ENTER NAME:#"+global.name+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
draw_text(320+draw_x,my_y3+1+draw_y,"ENTER NAME:#"+global.name+"##CONTROLS: Z X C#SYNC WITH THE BEAT!")
draw_text(321+draw_x,my_y3+draw_y,"ENTER NAME:#"+global.name+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
draw_text(319+draw_x,my_y3+draw_y,"ENTER NAME:#"+global.name+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
if global.inverted=0 draw_set_color(c_white) else draw_set_color(c_black)
draw_text(320+draw_x,my_y3+draw_y,"ENTER NAME:#"+global.name+"##CONTROLS: Z X C F1 F2 F3#SYNC WITH THE BEAT!")
}
if alpha>0
{
alpha-=0.05
if global.inverted=0 draw_set_blend_mode(bm_add) else draw_set_blend_mode(bm_subtract)
draw_set_color(make_color_hsv(0,0,255*alpha))
draw_rectangle(0,0,640,480,1)
draw_set_blend_mode(bm_normal)
}
// --- end code ---

// ===== EVENT: keypress F3 (type=9, subtype=114) =====
// --- code action ---
if instance_exists(player) exit else {if global.inverted=0 global.inverted=1 else global.inverted=0}
if global.inverted=1 background_color=c_black else background_color=c_white
with ebullet {image_index=global.inverted}
with bullet {image_index=global.inverted}
// --- end code ---

// ===== EVENT: keypress F2 (type=9, subtype=113) =====
action_webpage(http://h1.ripway.com/cactussoft/minubeat/highscore.php);

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if global.vol=0 global.vol=1 else global.vol=0
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if instance_exists(player) 
{
if global.my_score>global.highscore
{
draw_set_color(make_color_hsv(0,0,5))
if global.inverted=0 draw_set_blend_mode(bm_add) else draw_set_blend_mode(bm_subtract)
repeat (100)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(10)
}
send_score()
alpha=1
draw_set_blend_mode(bm_normal)
with player instance_destroy()
}
else player.dead=1
} 
else
{
draw_set_color(make_color_hsv(0,0,5))
if global.inverted=0 draw_set_blend_mode(bm_add) else draw_set_blend_mode(bm_subtract)
repeat (100)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(10)
}
game_end()
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if string_length(keyboard_string)>0 and global.name=""
{
global.name=keyboard_string
my_file=file_text_open_append("minusettings")
file_text_write_string(my_file,global.name)
file_text_close(my_file)
exit
}
if global.my_score>global.highscore
{
draw_set_color(make_color_hsv(0,0,5))
if global.inverted=0 draw_set_blend_mode(bm_add) else draw_set_blend_mode(bm_subtract)
repeat (100)
{
draw_rectangle(0,0,640,480,0)
screen_refresh()
sleep(10)
}
send_score()
alpha=1
draw_set_blend_mode(bm_normal)
with player instance_destroy()
exit
}
if !instance_exists(player) {if global.name="" exit else restart=1}
// --- end code ---
