// object bg_obj (index 9)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_y=0
alpha=-0.2
bgm_init()
song=bgm_LoadMod("notechno_loop.xm")
bgm_SetAttr(song,"cvolume",48)
bgm_Play(song,1)
app=0
exp1=0
exp2=0
exp3=0
exp4=0
enshoot=0
enshoot2=0
enshoot3=0
enshoot4=0
my_x=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if app=1 {app=0 sound_play(appear)}
if exp1=1 {exp1=0 sound_play(expl1)}
if exp2=1 {exp2=0 sound_play(expl2)}
if exp3=1 {exp3=0 sound_play(expl3)}
if exp4=1 {exp4=0 sound_play(expl4)}
if enshoot=1 {enshoot=0 sound_play(eshoot)}
if enshoot2=1 {enshoot2=0 sound_play(eshoot2)}
if enshoot3=1 {enshoot3=0 sound_play(eshoot3)}
if enshoot4=1 {enshoot4=0 sound_play(eshoot4)}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if menu.my_dir=180 {if my_x<30 my_x+=2} else {if my_x>0 my_x-=2}
if alpha<1 {alpha+=0.05 draw_set_alpha(alpha)}
start_y=my_y
if my_y<30 my_y+=1 else my_y=0
draw_set_color(c_white)
repeat (20)
{
draw_line(240,start_y,240+lengthdir_x(360,point_direction(320,300,240,start_y)),start_y+lengthdir_y(360,point_direction(320,300,240,start_y)))
draw_line(400,start_y,400+lengthdir_x(360,point_direction(320,300,400,start_y)),start_y+lengthdir_y(360,point_direction(320,300,400,start_y)))
start_y+=30
}
draw_line(240,0,240,601)
draw_line(400,0,400,601)
draw_set_alpha(1)
draw_set_color(c_black)
draw_rectangle(120-my_x,0,0,601,0)
draw_rectangle(520+my_x,0,640,601,0)
draw_set_color(c_white)
draw_set_alpha(alpha)
draw_rectangle(120-my_x,-1,-1,601,1)
draw_rectangle(520+my_x,-1,641,601,1)
draw_set_alpha(1)
// --- end code ---
