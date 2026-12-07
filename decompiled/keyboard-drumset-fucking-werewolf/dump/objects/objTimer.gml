// object objTimer (index 32)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
global.deathcause=0
global.pickups=0
start=current_time
global.headcount=0
on=0
global.getcd=0
global.showcd=0
global.points=0
text_show=0
myx=0
myy=0
speedup=0
sound_play(sndMusic)
start=current_time
global.headcount=0
on=0
global.getcd=0
global.showcd=0
global.points=0
text_show=0
myx=0
myy=0
speedup=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if current_time-start>=68040 and speedup=0 {
speedup=1
with objWolf {
background_hspeed[0]-=1
background_hspeed[1]-=2
background_hspeed[2]-=4
with objRunner image_speed+=0.15
bgblink=1
image_speed=0.5
sprite_index=sprWerewolfrun
speedup=170
with objRunner alarm[1]=50+random(500)
}
}
if current_time-start>=40000 and current_time-start<53930 {
if room=level1 or room=level1Fall {
global.points+=global.pickups
if instance_exists(objBatCount) global.points+=1
if global.pickups>=10 room=level2intro else {global.deathcause=1 game_over() room=rmGameOver}
}
}
if current_time-start>=53930 and current_time-start<54900 {
if room=level2 {
if objFlex.sprite_index=sprChange03 {global.points+=round((current_time-start-55000)*(1/1000)) room=level3intro} else {global.deathcause=3 game_over() room=rmGameOver}
}
}
if current_time-start>=54900 and current_time-start<80960 {
if room=level3intro {
room=level3
}
}
if current_time-start>=80960 and current_time-start<93980 {
if room=level3 {
global.points+=global.headcount
global.points+=objWolf.life+1
if global.headcount>=6 room=level3D else {global.deathcause=2 game_over() room=rmGameOver}
}
}
if current_time-start>=93980 and current_time-start<133030 {
if room=level3D {
if global.parts>=6 room=level4 else {global.deathcause=4 game_over() room=rmGameOver}
}
}
if current_time-start>=133030 and current_time-start<136110 {
if room=level4 {
global.points+=objWerewolfTop.life+1
room=level6
}
}
if current_time-start>=136110 and current_time-start<139420 {
if room=level6 {if objSkeleton.current>=6 room=level5intro else {global.deathcause=5 game_over() room=rmGameOver}}
}
if current_time-start>=139420 and current_time-start<145820 {
if room=level5intro room=level5cutscene
}
if current_time-start>=145820 and current_time-start<165390 {
if room=level5cutscene room=level5
}
if current_time-start>=165390 {
if room=level5 {if instance_exists(objBossHead) {global.deathcause=6 game_over() room=rmGameOver} else room=rmEnd}
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if room=level4 text_show=150
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=1 {draw_surface(global.surf,0,0) exit}

if text_show>0 {
text_show-=1
my_x=-3+random(6)
my_y=-3+random(6)
draw_set_color(make_color_hsv(random(255),255,255))
draw_set_font(fntTitleScreen)
draw_set_halign(fa_center)
draw_text_transformed(room_width/2+my_x-2,room_height/4+my_y,"KILL OR BE KILLED!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x+2,room_height/4+my_y,"KILL OR BE KILLED!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/4+my_y-2,"KILL OR BE KILLED!",2.25,2.25,0)
draw_text_transformed(room_width/2+my_x,room_height/4+my_y+2,"KILL OR BE KILLED!",2.25,2.25,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2+my_x,room_height/4+my_y,"KILL OR BE KILLED!",2.25,2.25,0)
}

if room=level1 or room=level1Fall {
image_angle=random(360)
image_xscale=2+random(1)
image_yscale=2+random(1)
image_blend=merge_color(c_white,c_lime,random(0.5))
sprite_index=sprParticle
draw_sprite_ext(sprite_index,image_index,room_width-106-2,36,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,room_width-106,36-2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,room_width-106,36+2,image_xscale,image_yscale,image_angle,c_black,image_alpha)
draw_sprite_ext(sprite_index,image_index,room_width-106+2,36,image_xscale,image_yscale,image_angle,c_black,image_alpha)

draw_sprite_ext(sprite_index,image_index,room_width-106,36,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
draw_set_halign(fa_center)
with objPlayer {
i=0
repeat (life) {
draw_sprite_ext(sprBatCount,0,32+i*48,36,2.5,2.5,image_angle,c_white,image_alpha)
i+=1
}
}
draw_set_font(fntGameplay)
draw_set_color(c_black)
draw_text_transformed(room_width-48-1,24,string(global.pickups)+"/10",2,2,0)
draw_text_transformed(room_width-48+1,24,string(global.pickups)+"/10",2,2,0)
draw_text_transformed(room_width-48,24+1,string(global.pickups)+"/10",2,2,0)
draw_text_transformed(room_width-48,24-1,string(global.pickups)+"/10",2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width-48,24,string(global.pickups)+"/10",2,2,0)
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,24,string(round((40000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,24,string(round((40000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24+1,string(round((40000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24-1,string(round((40000-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,24,string(round((40000-(current_time-start))*(1/1000))),2,2,0)
}

if room=level2
{
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,24,string(round((55000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,24,string(round((55000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24+1,string(round((55000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24-1,string(round((55000-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,24,string(round((55000-(current_time-start))*(1/1000))),2,2,0)
}

if room=level3
{
image_angle=0
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,24,string(round((80960-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,24,string(round((80960-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24+1,string(round((80960-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24-1,string(round((80960-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,24,string(round((80960-(current_time-start))*(1/1000))),2,2,0)

sprite_index=sprHeadcount

draw_sprite_ext(sprite_index,image_index,room_width-106,36,2,2,image_angle,c_white,image_alpha)
draw_set_halign(fa_center)

draw_set_font(fntGameplay)
draw_set_color(c_black)
draw_text_transformed(room_width-48-1,24,string(global.headcount)+"/6",2,2,0)
draw_text_transformed(room_width-48+1,24,string(global.headcount)+"/6",2,2,0)
draw_text_transformed(room_width-48,24+1,string(global.headcount)+"/6",2,2,0)
draw_text_transformed(room_width-48,24-1,string(global.headcount)+"/6",2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width-48,24,string(global.headcount)+"/6",2,2,0)


}

if room=level4
{
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,24,string(round((133000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,24,string(round((133000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24+1,string(round((133000-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,24-1,string(round((133000-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,24,string(round((133000-(current_time-start))*(1/1000))),2,2,0)
}

if room=level5 {
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,view_yview[0]+24,string(round((165390-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,view_yview[0]+24,string(round((165390-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,view_yview[0]+24+1,string(round((165390-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,view_yview[0]+24-1,string(round((165390-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,view_yview[0]+24,string(round((165390-(current_time-start))*(1/1000))),2,2,0)
}

if room=level6 {
draw_set_font(fntTimer)
draw_set_color(c_black)
draw_text_transformed(room_width/2-1,view_yview[0]+24,string(round((136110-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2+1,view_yview[0]+24,string(round((136110-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,view_yview[0]+24+1,string(round((136110-(current_time-start))*(1/1000))),2,2,0)
draw_text_transformed(room_width/2,view_yview[0]+24-1,string(round((136110-(current_time-start))*(1/1000))),2,2,0)
draw_set_color(c_white)
draw_text_transformed(room_width/2,view_yview[0]+24,string(round((136110-(current_time-start))*(1/1000))),2,2,0)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
sound_stop(sndMusic)
game_restart()
// --- end code ---
