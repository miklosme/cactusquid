// object objMission (index 22)
// sprite: sprMission
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_mission=next_state()
image_speed=0
h=random(255)
image_blend=make_color_hsv(h,255,255)
color2=make_color_hsv(h,255,255)
h+=125
if h>255 h-=255
background_color=make_color_hsv(h,random(255),random(100))
background_blend[1]=make_color_hsv(random(255),random(50)*round(random(3)),255)
background_blend[0]=merge_color(background_blend[1],c_black,0.1)
image_index=floor(random(4))
global.level+=1
if global.level=51 room=theend
alpha=1
change=0
selectdir=0
select=global.select
if global.character>0 
{
alarm[0]=160
bgm_FadeVol(global.current,0,2500)
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
bgm_Stop(global.current)
bgm_FadeVol(global.current,100,1)
room_goto_next()
// --- end code ---

// ===== EVENT: mouse global_right_pressed (type=6, subtype=54) =====
// --- code action ---
if global.character>0 exit
sound_play(pickup)
change=+1
// --- end code ---

// ===== EVENT: mouse global_left_pressed (type=6, subtype=53) =====
// --- code action ---
if global.character>0 exit
sound_play(pickup)
alarm[0]=90
bgm_FadeVol(global.current,0,1500)
if select=0 global.character=objCody
if select=1 global.character=objNewman
if select=2 global.character=objMitch
if select=3 global.character=objHobie
global.select=select
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,color2,image_alpha)
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_color(image_blend)
draw_text_transformed(320,16,my_mission+"#Mission:"+string(global.level)+" of 50",3,5,0)
draw_sprite_ext(sprite_index,4+select,640+lengthdir_x(320,selectdir),y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if abs(change)=1
{
if selectdir>0 selectdir-=10 else {if change>0 {if select<3 select+=1 else select=0} else {if select>0 select-=1 else select=3} change=0}
}
else
{
if selectdir<180 selectdir+=10
}
if alpha>0
{
alpha-=0.05
draw_set_alpha(alpha)
draw_set_color(c_black)
draw_rectangle(view_xview[0]-1,view_yview[0]-1,view_xview[0]+641,view_yview[0]+321,0)
draw_set_alpha(1)
}
// --- end code ---

// ===== EVENT: keypress D (type=9, subtype=68) =====
// --- code action ---
if global.character>0 exit
change=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if global.character>0 exit
change=-1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if global.character>0 exit
change=1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if global.character>0 exit
change=-1
sound_play(pickup)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if global.character>0 exit
alarm[0]=90
sound_play(pickup)
bgm_FadeVol(global.current,0,1500)
if select=0 global.character=objCody
if select=1 global.character=objNewman
if select=2 global.character=objMitch
if select=3 global.character=objHobie
global.select=select
// --- end code ---
