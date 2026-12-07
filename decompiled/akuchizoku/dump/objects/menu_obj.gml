// object menu_obj (index 17)
// sprite: menuside_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
my_y=-320
target_y=-160
image_speed=0
index=0
my_x=-320
my_x2=0
opt=0
/*bgm_init()
song=bgm_LoadMod("486.xm")
bgm_play(song,1)

exit*/
SS_LoopSound(global.song1)
SS_SetSoundVol(global.song1,10000)
selected=0
vol=1
current=0
my_select=0
global.completed=-1
global.choice=0
global.story=1
global.gotolevel=-1
global.quit=-1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if my_y>target_y my_y-=4
if my_y<target_y my_y+=4
if index<5.8 index+=0.2 else index=0
if my_x<0 my_x+=8
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
exit
bgm_Stop(song)
bgm_Unload(song)
song=bgm_LoadMod("inspiration.xm")
bgm_Play(song,1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
y=0
image_index=floor(index)
x=my_x-8 draw_sprite_snap()

if !instance_exists(character_select) draw_sprite_part_ext(submenuspr,current*2+round(frac(index)),0,50+(my_y*0.25),160,16,0,200+(my_y),4,4,c_white,image_alpha) else {if my_x2<640 my_x2+=16}
//draw_sprite_part_ext(submenuspr,0,0,0,160,120,0,0,4,4,c_white,image_alpha)
y=my_y
image_index=6
x=my_x2 draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if instance_exists(character_select) exit
/*if opt=0
{
if target_y<0 { target_y+=80}
exit
}*/
sound_play(select2)
if target_y<80 {if my_select<2 {my_select+=1 target_y+=80}}
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if instance_exists(character_select) exit
if target_y>-160 {if my_select>0 {my_select-=1 sound_play(select2) target_y-=80}}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if current=0
{
SS_StopSound(global.song1)
SS_StopSound(global.song2)
SS_StopSound(global.song3)
SS_StopSound(global.song4)
SS_StopSound(global.song5)
SS_FreeSound(global.song1)
SS_FreeSound(global.song2)
SS_FreeSound(global.song3)
SS_FreeSound(global.song4)
SS_FreeSound(global.song5)
display_reset()
sleep(3000)
game_end() 
exit
}
else {sound_play(select2) current=0}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if instance_exists(character_select) exit
sound_play(select)
global.gotoroom=-1
if current=0
{
if my_select=0 {current=1 exit}
if my_select=2 {current=4 exit}
if my_select=1 
{
SS_StopSound(global.song1)
SS_StopSound(global.song2)
SS_StopSound(global.song3)
SS_StopSound(global.song4)
SS_StopSound(global.song5)
SS_FreeSound(global.song1)
SS_FreeSound(global.song2)
SS_FreeSound(global.song3)
SS_FreeSound(global.song4)
SS_FreeSound(global.song5)
display_reset()
sleep(3000)
game_end() 
exit
}
}

if current=1
{
if my_select=0 {global.choice=0 global.gotolevel=-1 instance_create(x,y,fade_out) exit}
if my_select=1 {current=2 exit}
if my_select=2 {current=3 exit}
}


if current=2
{
if my_select=0 {global.story=0 instance_create(x,y,character_select) global.gotolevel=room0 global.nextsong=global.song2 exit}
if my_select=1 {global.story=0 instance_create(x,y,character_select) global.gotolevel=level2_room global.nextsong=global.song3 exit}
if my_select=2 {global.story=0 instance_create(x,y,character_select) global.gotolevel=room4 global.nextsong=global.song5 exit}
}

if current=3
{
if my_select=0 {current=0 global.difficulty=1 exit}
if my_select=1 {current=0 global.difficulty=0 exit}
if my_select=2 {current=0 exit}
}

if current=4 current=0
// --- end code ---
