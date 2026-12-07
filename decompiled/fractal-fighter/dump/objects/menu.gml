// object menu (index 10)
// sprite: sprite11
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=180
shake=0
combo=0
combotime=0
combo_dir=0
my_combo=0
if file_exists("config.dat")
{
load_score()
}
else
{
init_score()
}
score_dir=180
draw_score=0
gameover=0
select=0
level=0
my_lives=0
global.factor=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(player)
{
if my_dir>0 my_dir-=2
}
else
{
if my_dir<180 {my_dir+=2 if my_dir=180 {if select=0 instance_create(320,240,enemy1) if select=1 instance_create(320,240,random_enemy) level=0}}
}
//draw_sprite(back_menu,0,0+lengthdir_x(320,my_dir),120)
if shake>0
{
shake-=0.2
shake_screen()
}
else {view_xview[0]=0 view_yview[0]=0 view_wview[0]=640 view_hview[0]=600 view_angle[0]=0}
if combotime>0
{
if instance_exists(segment) combotime-=1 else {if !instance_exists(player) combotime=0}
if combotime=0 {if combo>4 {my_combo=combo combo_dir=360 my_score+=round(((100*floor((combo+10)/10))/global.factor)*combo)} combo=0}
}
if combo_dir>0
{
combo_dir-=4
draw_set_alpha(0.5-lengthdir_x(0.5,combo_dir))
draw_set_color(c_white)
draw_set_halign(fa_center)
draw_set_font(font1)
draw_text(320,16,string(my_combo)+"x"+string(round((100*floor((my_combo+10)/10))/global.factor))+" POINTS")
draw_set_halign(fa_left)
draw_set_font(font0)
draw_set_alpha(1)
}
if score_dir>0 score_dir-=1
draw_set_font(font3)
if draw_score<my_score draw_score+=100
if draw_score>my_score draw_score=my_score
draw_set_color(c_white)
draw_text_transformed(117-bg_obj.my_x,-308+lengthdir_x(320,score_dir),"highscore:"+string(highscore),1,1,-90)
draw_text_transformed(525+bg_obj.my_x,908-lengthdir_x(320,score_dir),"score:"+string(draw_score),1,1,90)
start_y=908+lengthdir_x(320,my_dir)
if instance_exists(player) {repeat my_lives+1 {draw_sprite(player_spr,3,108-bg_obj.my_x,start_y) start_y-=18}}
if my_dir=180 exit
draw_set_color(c_black)
draw_rectangle(260,66+lengthdir_x(220,my_dir),380,128+lengthdir_x(220,my_dir),0)
draw_rectangle(120,0+lengthdir_x(220,my_dir)-44,521,0+lengthdir_x(220,my_dir)+44,0)
draw_rectangle(404,66+lengthdir_x(220,my_dir),236,128+lengthdir_x(220,my_dir),0)
draw_set_color(c_white)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_text(320,-54+lengthdir_x(220,my_dir),"GAME BY: CACTUS    MUSIC BY: JOHN MARWIN")
draw_text(320,46+lengthdir_x(220,my_dir),"Z:SHOOT   X:LASER   C:TARGET   ENTER:START")
draw_set_halign(fa_left)
draw_set_font(font2)
draw_line(236,66+lengthdir_x(220,my_dir),260,66+lengthdir_x(220,my_dir))
draw_line(404,66+lengthdir_x(220,my_dir),380,66+lengthdir_x(220,my_dir))
draw_line(236,78+lengthdir_x(220,my_dir),260,78+lengthdir_x(220,my_dir))
draw_line(404,78+lengthdir_x(220,my_dir),380,78+lengthdir_x(220,my_dir))
draw_line(236,90+lengthdir_x(220,my_dir),260,90+lengthdir_x(220,my_dir))
draw_line(404,90+lengthdir_x(220,my_dir),380,90+lengthdir_x(220,my_dir))
draw_line(236,102+lengthdir_x(220,my_dir),260,102+lengthdir_x(220,my_dir))
draw_line(404,102+lengthdir_x(220,my_dir),380,102+lengthdir_x(220,my_dir))
draw_line(236,115+lengthdir_x(220,my_dir),260,115+lengthdir_x(220,my_dir))
draw_line(404,115+lengthdir_x(220,my_dir),380,115+lengthdir_x(220,my_dir))
draw_line(236,128+lengthdir_x(220,my_dir),260,128+lengthdir_x(220,my_dir))
draw_line(404,128+lengthdir_x(220,my_dir),380,128+lengthdir_x(220,my_dir))
draw_line(404,66+lengthdir_x(220,my_dir),404,128+lengthdir_x(220,my_dir))
draw_line(236,66+lengthdir_x(220,my_dir),236,128+lengthdir_x(220,my_dir))

draw_rectangle(260,57+lengthdir_x(220,my_dir),380,137+lengthdir_x(220,my_dir),1)
draw_rectangle(266,72+lengthdir_x(220,my_dir),374,122+lengthdir_x(220,my_dir),1)
if level=0
{
draw_sprite(pointer_spr,1,274,82+(select*14)+lengthdir_x(220,my_dir))
draw_text(288,76+lengthdir_x(220,my_dir),"NORMAL MODE#RANDOM MODE#EXIT GAME")
}
else
{
draw_text(275,76+lengthdir_x(220,my_dir),"NUMBER OF SHIPS")
start_x=286
repeat my_lives+1 {draw_sprite(player_spr,3,start_x,104+lengthdir_x(220,my_dir)) start_x+=17}
}
draw_line(120,0+lengthdir_x(220,my_dir)-44,521,0+lengthdir_x(220,my_dir)-44)
draw_line(120,0+lengthdir_x(220,my_dir)+44,521,0+lengthdir_x(220,my_dir)+44)
if gameover=0 draw_sprite(sprite_index,0,320,0+lengthdir_x(220,my_dir)) else draw_sprite(game_over,0,320,0+lengthdir_x(220,my_dir))
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if instance_exists(player) exit
if level=0
{
if select<2 select+=1
}
else {if my_lives>0 my_lives-=1}
sound_play(targetsnd)
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(player) exit
if level=0
{
if select>0 select-=1
}
else {if my_lives<4 my_lives+=1}
sound_play(targetsnd)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if select=2 
{
if my_score>highscore save_score() 
with bg_obj {bgm_FadeVol(song,0,500)}
game_end() 
exit
}
if level=0 {level=1 exit}
if instance_exists(enemy) exit
if instance_exists(player) exit
if combotime>0 exit
my_id=instance_create(320,615,player)
my_id.vspeed=-4
my_id.friction=0.125
if my_score>highscore save_score() else my_score=0
draw_score=0
global.factor=my_lives+1
// --- end code ---
