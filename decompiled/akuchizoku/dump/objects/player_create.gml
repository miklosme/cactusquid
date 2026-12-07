// object player_create (index 41)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-641 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
/*if room=room0
{
if global.choice=0 instance_create(x,y,player) 
if global.choice=1 instance_create(x,y,rocketeer)
if global.choice=2 instance_create(x,y,woman)
if global.choice=3 instance_create(x,y,cancerbaby)
}*/
exp1=0
sh1=0
sh2=0
sh3=0
exp2=0
shake=0
vol=1
on=1
bsnd1=0
if room=room0 life=2 else life=3
reload=100
my_dir=0
dreload=100
time=60*60*5
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
instance_create(x,y,fade_out)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if time>0 time-=1 else {life=0 if room=room4 {with player_obj event_perform(ev_user0,0)}}
if exp1>0 {exp1=0 sound_play(expell)}
if sh1>0 {sh1=0 sound_play(satellitefire)}
if sh2>0 {sh2=0 sound_play(puke)}
if sh3>0 {sh3=0 sound_play(softsound)}
if exp2>0 {exp2=0 sound_play(expell2)}
if bsnd1>0 {bsnd1=0 sound_play(bombsnd)}
if shake>0 
{
shake-=0.5
view_xview[0]=round((-shake+random(shake*2))/4)*4
view_yview[0]=round((-shake+random(shake*2))/4)*4
}
if instance_exists(hatch) exit
if !instance_exists(player_obj)
{
if reload>0 reload-=1 else
{
if life>0
{
life-=1
reload=100
if global.choice=0 my_id=instance_create(-60,100,player) 
if global.choice=1 my_id=instance_create(-60,100,rocketeer)
if global.choice=2 my_id=instance_create(-60,100,woman)
if global.choice=3 my_id=instance_create(-60,100,cancerbaby)
my_id.hspeed=8
my_id.friction=0.15
}
else
{
if room=room0 or room=room4 or room=level2_room {if !instance_exists(fade_out) instance_create(0,0,fade_out)}
}
}
}
exit
if !instance_exists(fade_out) exit
if vol>0 
{
vol-=0.025
SS_SetSoundVol(global.song2,vol*10000)
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if room=room4
{
time=60*60*5
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(boss)
{

if room=room4
{
if boss.ready=1 and on=1
{
if my_dir<180 or dreload=0
{
if my_dir<335 my_dir+=5 else on=0
}
else dreload-=1
draw_set_font(bosstitle)
draw_set_color(c_black)
draw_set_halign(fa_center)
minutes=floor(time*(1/(60*60)))
seconds=floor((time-(floor(time*(1/(60*60)))*60*60))*(1/60))
if string_length(string(seconds))<2 my_seconds="0"+string(seconds) else my_seconds=string(seconds)
draw_text_transformed(320,316,boss.name+"#0"+string(minutes)+":"+my_seconds,4,4,0)
draw_text_transformed(320,324,boss.name+"#0"+string(minutes)+":"+my_seconds,4,4,0)
draw_text_transformed(316,320,boss.name+"#0"+string(minutes)+":"+my_seconds,4,4,0)
draw_text_transformed(324,320,boss.name+"#0"+string(minutes)+":"+my_seconds,4,4,0)
if round(2-lengthdir_x(2,my_dir))=0 draw_set_color(c_black)
if round(2-lengthdir_x(2,my_dir))=1 draw_set_color(c_dkgray)
if round(2-lengthdir_x(2,my_dir))=2 draw_set_color(c_gray)
if round(2-lengthdir_x(2,my_dir))=3 draw_set_color(c_ltgray)
if round(2-lengthdir_x(2,my_dir))=4 draw_set_color(c_white)
draw_text_transformed(320,320,boss.name+"#0"+string(minutes)+":"+my_seconds,4,4,0)
}
}
else
{

if boss.ready=1 and on=1
{
if my_dir<180 or dreload=0
{
if my_dir<335 my_dir+=5 else on=0
}
else dreload-=1
draw_set_font(bosstitle)
draw_set_color(c_black)
draw_set_halign(fa_center)
draw_text_transformed(320,316,boss.name,4,4,0)
draw_text_transformed(320,324,boss.name,4,4,0)
draw_text_transformed(316,320,boss.name,4,4,0)
draw_text_transformed(324,320,boss.name,4,4,0)
if round(2-lengthdir_x(2,my_dir))=0 draw_set_color(c_black)
if round(2-lengthdir_x(2,my_dir))=1 draw_set_color(c_dkgray)
if round(2-lengthdir_x(2,my_dir))=2 draw_set_color(c_gray)
if round(2-lengthdir_x(2,my_dir))=3 draw_set_color(c_ltgray)
if round(2-lengthdir_x(2,my_dir))=4 draw_set_color(c_white)
draw_text_transformed(320,320,boss.name,4,4,0)
}
}


}
else {on=1 my_dir=0 dreload=100}
draw_set_font(font0)
draw_set_color(c_yellow)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
if instance_exists(player_obj) draw_sprite_ext(heart,0+player_obj.bombs,36,48,4,4,0,c_white,1) else draw_sprite_ext(heart,0,36,48,4,4,0,c_white,1)
draw_text_transformed(48,28,":"+string(life),4,4,0)
if global.choice=0 
{
draw_sprite_ext(pickup_rocket,1,88,48,4,4,0,c_white,1)
if instance_exists(player) draw_text_transformed(96,28,":"+string(player.missiles),4,4,0) else
{
draw_text_transformed(96,28,":3",4,4,0)
}
}
if global.choice=2 
{
draw_sprite_ext(pickup_laser,1,88,48,4,4,0,c_white,1)
if instance_exists(woman) draw_text_transformed(100,28,":"+string(woman.lasers),4,4,0) else
{
draw_text_transformed(100,28,":3",4,4,0)
}
}
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
exit
if instance_exists(fade_out) exit
my_id=instance_create(x,y,fade_out)
my_id.on=1
SS_StopSound(global.song1)
SS_FreeSound(global.song1)
SS_LoopSound(global.song3)
room=room4
// --- end code ---
