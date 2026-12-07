// object atmosphere (index 3)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_x=0
draw_y=0
alpha=0
flash=0
closey=180
intro_level=0
my_level=0
amount1=0
amount2=0
level_start=0
level_alpha=0
start=0
restart=2
restart_reload=200
timestart=0
time=0
scorestart=0
timerdir=0
menu=0
menu_dir=0
select=0
with gameplay
{
level=0
create_boss(level)
level=1
}
quit=0
with strings instance_destroy()
background_color=make_color_hsv(32,56*global.bwoff,236)
skipalpha=0
enemyskip=0
losealpha=0
global.fg_color=make_color_hsv(33,70*global.bwoff,170)
// --- end code ---

// ===== EVENT: keyboard subtract (type=5, subtype=109) =====
// --- code action ---
if global.overlay<1 global.overlay+=0.002
// --- end code ---

// ===== EVENT: keyboard add (type=5, subtype=107) =====
// --- code action ---
if global.overlay>0.002 global.overlay-=0.002
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if menu=0 exit
if global.overlay>0.002 and select=1 global.overlay-=0.002
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if menu=0 exit
if global.overlay<1 and select=1 global.overlay+=0.002
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
with enemy
{
if object_index=boss nothing=1 else
{
d3d_set_lighting(1)
d3d_light_define_point(1,x-100,y-100,z+100,900000,c_white)
d3d_light_enable(1,1)
d3d_light_define_point(2,x+100,y+100,z+100,900000,c_white)
d3d_light_enable(2,1)
d3d_set_lighting(1)
if energie>0
{
d3d_set_hidden(0)
d3d_set_shading(0)
draw_set_alpha(0.75+random(0.25))
draw_set_color(c_white)
d3d_transform_set_identity()
d3d_transform_add_rotation_y(180)
d3d_transform_add_rotation_z(random(360))
d3d_transform_add_translation(x,y,z)
d3d_draw_ellipsoid(-6*size,-6*size,-6*size,6*size,6*size,6*size,-1,1,1,12)
d3d_transform_set_identity()
d3d_set_shading(1)
d3d_set_lighting(0)
draw_set_blend_mode(bm_add)
if global.ikaruga=0 draw_circle_color(x,y,7*size,c_red,c_black,0) else {if bori[0]=1 draw_circle_color(x,y,7*size,c_red,c_black,0) else draw_circle_color(x,y,7*size,c_blue,c_black,0)}
draw_set_blend_mode(bm_normal)
d3d_set_lighting(1)
d3d_set_hidden(1)
draw_set_alpha(1)
}
d3d_set_lighting(0)
}
}


d3d_set_projection_ortho(0,0,640,340,0)
d3d_set_lighting(0)
d3d_set_shading(1)
if atmosphere.timestart=1
{
minutes=floor(time*((1/40)*(1/60)))
seconds=floor((time-(minutes*60*40))*0.025)
hundreds=floor(((time-(seconds*40))-(minutes*60*40))*2.5)
minutes=string(minutes)
if string_length(minutes)<2 minutes="0"+minutes
seconds=string(seconds)
if string_length(seconds)<2 seconds="0"+seconds
hundreds=string(hundreds)
if string_length(hundreds)<2 hundreds="0"+hundreds
draw_set_font
(font3)
draw_set_halign(fa_left)
if global.ikaruga=0
{
if keyboard_check(ord('X')) and keyboard_check(ord('Z')) {if timerdir<360 timerdir+=6 else timerdir=6} else {if timerdir>180 timerdir-=180 if timerdir>0 timerdir-=10 else timerdir=0}
draw_set_alpha(0.35+abs(lengthdir_y(0.65,timerdir)))
}
else draw_set_alpha(0.35)

draw_set_color(c_white)
draw_text(480,290,minutes+":"+seconds+":"+hundreds)
if global.enemies=1
{
if instance_exists(enemy) {if gameplay.level<=global.names draw_text(30,290,string_copy(global.my_name[gameplay.level],1,string_length(global.my_name[gameplay.level])-1)+' Prototype"') else draw_text(30,290,string_copy(global.my_name[gameplay.level-global.names],1,string_length(global.my_name[gameplay.level-global.names])-1)+' Prototype"')}
}
else
{
if instance_exists(enemy) {if gameplay.level<=global.names draw_text(30,290,global.my_name[gameplay.level]) else draw_text(30,290,string_copy(global.my_name[gameplay.level-global.names],1,string_length(global.my_name[gameplay.level-global.names])-1)+' II"')}
}
draw_set_alpha(1)
if time>0 time-=1 else {time=0 with player {explode=1 instance_destroy()}}
if time>7200
{
global.my_score+=(time-7200)*20
time=7200
}
}
if scorestart=1
{
global.my_score=round(global.my_score)
draw_score=string(global.my_score)
while string_length(draw_score)<12 draw_score="0"+draw_score
if global.ikaruga=0 draw_hscore=string(global.highscore1) else draw_hscore=string(global.highscore2)
while string_length(draw_hscore)<12 draw_hscore="0"+draw_hscore
draw_set_font(font4)
draw_set_alpha(0.35)
draw_set_color(c_white)
draw_set_halign(fa_left)
draw_text(15,15,draw_hscore)
draw_text(15,38,draw_score)
draw_set_alpha(1)
if skipalpha>0
{
skipalpha-=0.01
draw_set_halign(fa_right)
draw_set_font(font5)
draw_set_alpha(skipalpha)
draw_text(625,15,"BONUS: "+string(enemyskip)+" UNITS SKIPPED")
draw_set_alpha(1)
draw_set_halign(fa_left)
}
if losealpha>0
{
losealpha-=0.01
draw_set_halign(fa_right)
draw_set_font(font5)
draw_set_alpha(losealpha)
draw_text(625,15,"PENALTY: 40 SECONDS LOST")
draw_set_alpha(1)
draw_set_halign(fa_left)
}
}

draw_set_blend_mode(bm_subtract)
//background_color=make_color_hsv(0,0,230+random(5))
color1=make_color_hsv(0,0,10+random(10))
color2=make_color_hsv(0,0,10+random(10))
color3=make_color_hsv(0,0,10+random(10))
color4=make_color_hsv(0,0,10+random(10))
draw_rectangle_color(0,0,640,340,color1,color2,color3,color4,0)
draw_set_blend_mode(bm_normal)

if intro_level=1 and restart=2
{
draw_set_blend_mode(bm_add)
if level_start=0
{
if amount1<1 amount1+=0.05 else {if amount2<1 amount2+=0.05 else {timestart=1 if level_alpha<1 level_alpha+=0.02}}
if amount2>=1 
{
with enemy instance_destroy() 
with bullet instance_destroy()
if start=0
{
start=1
bgseed=0
my_id=instance_create(160,-150,strings)
my_id.limit=60
with my_id check_limit()
my_id=instance_create(160,-150,strings)
my_id.z=-340
my_id.limit=400
with my_id check_limit()
global.fg_color=make_color_hsv(35,22*global.bwoff,170)
background_color=make_color_hsv(235,10*global.bwoff,236)
scorestart=1
}
}
}
if level_start=1 and restart=2
{
if level_alpha>0 level_alpha-=0.02 else {if amount1>0 amount1-=0.05 else {if amount2>0 amount2-=0.05 else {instance_create(160,175,player) gameplay.level=0 instance_create(160,-10,normal_enemy) intro_level=0 level_start=0}}}
}
color1=merge_color(c_black,make_color_hsv(0,0,235+random(10)),amount1)
color2=merge_color(c_black,make_color_hsv(0,0,235+random(10)),amount1*0.5+amount2*0.5)
draw_rectangle_color(0,0,640,340,color1,color2,color2,color1,0)
draw_set_blend_mode(bm_normal)
//draw_rectangle_color(0,0,640,340,c_red,c_blue,c_green,c_yellow,0)
if level_alpha>0 draw_sprite_ext(level_title,my_level,320+draw_x,160+draw_y,0.5,0.38,0,c_white,(0.5+random(0.2))*level_alpha)
}

if !instance_exists(player) and restart<2
{
if restart_reload>0 restart_reload-=1 else
{
if restart=1
{
if amount1<1 amount1+=0.1 else {if amount2<1 amount2+=0.1 else {restart=0 if global.ikaruga=0 {if global.my_score>global.highscore1 submit_score()} if global.ikaruga=1 {if global.my_score>global.highscore2 submit_score()}}}
}
if restart=0
{
if amount1>0 amount1-=0.1 else {if amount2>0 amount2-=0.1 else {if quit=1 {with enemy {restart=1 instance_destroy()} instance_destroy() instance_create(x,y,object_index)} else {gameplay.level=-1 with enemy instance_destroy() instance_create(160,175,player) restart=1 intro_level=0 level_start=0}}}
}
d3d_set_shading(1)
d3d_set_lighting(0)
draw_set_blend_mode(bm_add)
color1=merge_color(c_black,make_color_hsv(0,0,235+random(10)),amount1)
color2=merge_color(c_black,make_color_hsv(0,0,235+random(10)),amount1*0.5+amount2*0.5)
draw_rectangle_color(0,0,640,340,color1,color2,color2,color1,0)
draw_set_blend_mode(bm_normal)
//draw_rectangle_color(0,0,640,340,c_red,c_blue,c_green,c_yellow,0)
}

}

/*
draw_set_alpha(0.1-random(0.01))
draw_set_color(c_black)
draw_rectangle(0,40+draw_y,640,130+draw_y,0)
draw_set_alpha(1)
draw_set_font(font0)
draw_set_valign(fa_center)
draw_set_halign(fa_center)
draw_set_color(c_white)
draw_set_alpha(1)*/

if instance_exists(boss)
{
if boss.number=0 and boss.size>=1 {if alpha<1 alpha+=0.025}
else {if alpha>0 alpha-=0.05}
}
else {if alpha>0 alpha-=0.05}
draw_sprite_ext(titlespr2,0,320+draw_x,65+draw_y,1,0.789,0,make_color_hsv(33,random(33)*global.bwoff,255),(0.6+random(0.2))*alpha*(1-amount1))
if intro_level=0 and timestart=0
{
draw_set_alpha(0.35*alpha*(1-amount1))
draw_set_font(font5)
draw_set_halign(fa_center)
draw_set_color(c_white)
draw_text(320,297,"PRESS F1 FOR OPTIONS")
draw_set_alpha(1)
draw_set_halign(fa_left)
}
draw_set_blend_mode(bm_subtract)
d3d_set_shading(1)
repeat (floor(random(32))) draw_sprite_ext(sprite_index,random(13),random(640),random(340),0.25+random(0.5),0.25+random(0.5),random(360),make_color_hsv(0,0,random(100)),1)
draw_circle_color(320,170,400+random(5),c_black,make_color_hsv(0,0,80+random(8)),0)
flash=0
draw_set_blend_mode(bm_normal)
draw_x+=-0.1+random(0.2)
draw_y+=-0.1+random(0.2)
if round(random(30))=1 draw_x=0
if round(random(30))=1 draw_y=0
if closey>0 and quit=0
{
draw_set_color(c_black)
draw_rectangle(0,0,640,closey,0)
draw_rectangle(0,340,640,340-closey,0)
closey-=2
}

if quit=1
{
time=0
with player {explode=1 instance_destroy()}
draw_set_color(c_black)
draw_rectangle(0,0,640,closey,0)
draw_rectangle(0,340,640,340-closey,0)
if closey<180 closey+=2 else {with enemy {restart=1 instance_destroy()} with birds instance_destroy() with bullet instance_destroy() instance_destroy() instance_create(x,y,object_index)}
}

if alpha>0.3 and amount1<0.3 and global.subtitles=1
{
if my_level=0 my_title='"Protoganda"'
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text(320-1,280,my_title)
draw_text(320,280-1,my_title)
draw_text(320,280+1,my_title)
draw_text(320+1,280,my_title)
draw_set_color(c_white)
draw_text(320,280,my_title)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
}

if level_alpha>0.6 and restart=2 and global.subtitles=1
{
if my_level=0 my_title='"Strings"'
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text(320-1,280,my_title)
draw_text(320,280-1,my_title)
draw_text(320,280+1,my_title)
draw_text(320+1,280,my_title)
draw_set_color(c_white)
draw_text(320,280,my_title)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
}
if room=enemy_editor 
{
draw_editor()
}
if global.overlay>0
{
draw_set_alpha(global.overlay)
draw_set_color(c_black)
draw_rectangle(0,0,640,340,0)
draw_set_alpha(1)
}
if menu=1
{
if menu_dir<180 menu_dir+=5
draw_game_menu()
}
if menu=0
{
if menu_dir>0 {menu_dir-=10 draw_game_menu()}
}
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
if alpha>0 and amount1=0
{
if menu=1 {save_settings() menu=0} else {menu=1 select=0}
}
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if select<8 select+=1 else select=0
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if select>0 select-=1 else select=8
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if instance_exists(boss) {if menu=1 {save_settings() menu=0} else {global.quit=1 pause()}} else {if instance_exists(player) quit=1 time=0}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if menu=1 
{
if select=0 {if global.ikaruga=1 global.ikaruga=0 else global.ikaruga=1 exit}
if select=2 {if global.enemies<2 global.enemies+=1 else global.enemies=0 exit}
if select=3 {set_resolution() exit}
if select=4 {if global.online=1 global.online=0 else global.online=1 exit}//online highscores
if select=5 {if global.bwoff=1 {global.bwoff=0} else {global.bwoff=1} background_color=make_color_hsv(32,56*global.bwoff,236) exit}//bw/color
if select=6 {if global.music=1 {bgm_Stop(global.song) global.music=0} else {bgm_Play(global.song,1) global.music=1} exit}
if select=7 {if global.subtitles=1 global.subtitles=0 else global.subtitles=1 exit}//subtitles
if select=8 {save_settings() menu=0 exit}
exit
}
if amount1>=1 and amount2>=1 and menu=0 {level_start=1}
// --- end code ---
