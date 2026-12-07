// object controller (index 0)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-12 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
surf1=surface_create(640,320)
surf2=surface_create(640,320)
surface_set_target(surf1)
draw_clear_alpha(c_black,0)
surface_reset_target()
surface_set_target(surf2)
draw_clear(c_black)
surface_reset_target()
set_automatic_draw(false)
lasts=-245
shake=0
grenades=9
time=0
levelscore=0
combotime=0
combo=0
multiplier=0
//global.mission="DESTRUCTION OF THE BASE"



global.my_x=0
global.my_y=0
with player {global.my_x+=x global.my_y+=y}
center_x=global.my_x*(1/instance_number(player))
center_y=global.my_y*(1/instance_number(player))
view_xview[0]=center_x-160
view_yview[0]=center_y-80
view_angle[0]=10
view_wview[0]=320
view_hview[0]=160
start=0
screen_redraw()
sleep(1000)
sh1=0
sh2=0
sh3=0
draw_combo=0
ex=0
grenades=9
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
draw_combo=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sh1=1 {sh1=0 sound_play(shoot1)}
if sh2=1 {sh2=0 sound_play(shoot2)}
if sh3=1 {sh3=0 sound_play(shoot3)}
if ex=1 {ex=0 sound_play(global.ex[floor(random(5))])}



if start=0
{
if view_xview[0]>10 view_xview[0]-=10 else {if view_xview[0]<-10 view_xview[0]+=10 else view_xview[0]=0}
if view_yview[0]>10 view_yview[0]-=10 else {if view_yview[0]<-10 view_yview[0]+=10 else view_yview[0]=0}

if view_angle[0]>0 view_angle-=10/32
if view_wview[0]<640 view_wview[0]+=10
if view_hview[0]<320 view_hview[0]+=5
if view_angle[0]=0 and view_xview[0]=0 and view_yview[0]=0 and view_wview[0]=640 and view_hview[0]=320 start=1
}



surface_set_target(surf1)
if combotime>-1 combotime-=1
draw_clear_alpha(c_black,0)
with visibles /*{draw_set_blend_mode(bm_add)*/ draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha) /*draw_set_blend_mode(bm_normal)}*/
if combotime=0
{
if multiplier>=0.5
{
levelscore+=floor(combo*multiplier)
my_string=string(floor(combo*multiplier))+" COMBO POINTS!"
alarm[0]=40
}
combo=0
multiplier=0
}
if draw_combo=1
{
draw_combo=0
draw_set_color(make_color_hsv(random(255),random(255),255))
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(view_xview[0]+view_wview[0]*0.5,view_yview[0]+view_hview[0]*0.8,my_string,1,1,-view_angle[0])
}
draw_set_color(c_black)
draw_rectangle(0,room_height-20,room_width+1,room_height+4,0)
surface_reset_target()
surface_set_target(surf2)
draw_surface_ext(surf2,-4,-2,1+(4/480),1+(3/480),random(1),c_white,1)
draw_surface_ext(surf1,0,0,1,1,0,c_white,0.99)
surface_reset_target()
screen_redraw()
time+=1 
if shake>0 and instance_exists(castle) and instance_exists(player)
{
shake-=0.25
view_xview[0]=-shake+random(shake*2)
view_yview[0]=-shake+random(shake*2)
}
// --- end code ---

// ===== EVENT: keyboard C (type=5, subtype=67) =====
// --- code action ---
if !instance_exists(player) exit
if grenades<=0 exit
if player.reload>0 exit
if !player.sprite_index=sprPlayer exit
with player
{
my_id=instance_create(x+10,y,grenade)
my_id.my_y=y
reload=40
}
grenades-=1
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
check=0
with player {if !place_free(x,y+1) and y+1<room_height controller.check=1}
if check=1 exit
with player
{
if !sprite_index=sprPlayer exit
y+=1
image_index-=0.2
}
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
check=0
with player {if !place_free(x+1,y) and x+1<room_width controller.check=1}
if check=1 exit
with player
{
if !sprite_index=sprPlayer exit
x+=1
image_index-=0.2
}
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
check=0
with player {if !place_free(x,y-1) and y-1>0 controller.check=1}
if check=1 exit
with player
{
if !sprite_index=sprPlayer exit
y-=1
image_index-=0.2
}
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
check=0
with player {if !place_free(x-1,y) and x-1>0 controller.check=1}
if check=1 exit
with player
{
if !sprite_index=sprPlayer exit
x-=1
image_index-=0.2
}
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
surface_free(surf1)
surface_free(surf2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
//draw_clear(c_black)
draw_set_blend_mode(bm_max)
draw_surface(surf2,0,0)
draw_set_blend_mode(bm_normal)
if !instance_exists(castle) and instance_exists(player)
{
if combotime>1 combotime=1
global.my_x=0
global.my_y=0
with player {global.my_x+=x global.my_y+=y}
center_x=global.my_x*(1/instance_number(player))
center_y=global.my_y*(1/instance_number(player))
if view_xview[0]<center_x-5-160 view_xview[0]+=10
if view_yview[0]<center_y-5-80 view_yview[0]+=5

if view_angle[0]<10 view_angle+=10/32
if view_wview[0]>320 view_wview[0]-=10
if view_hview[0]>160 view_hview[0]-=5

draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(make_color_hsv(random(255),random(255),255))
draw_text_transformed(view_xview[0]+view_wview[0]*0.5,view_yview[0]+view_hview[0]*0.5,"MISSION COMPLETE!!####SCORE: "+string(levelscore),1,1,-view_angle[0])
}

if instance_exists(castle) and !instance_exists(player)
{
global.my_x=0
global.my_y=0
with castle {global.my_x+=x global.my_y+=y}
center_x=global.my_x*(1/instance_number(castle))
center_y=global.my_y*(1/instance_number(castle))
if view_xview[0]<center_x-5-160 view_xview[0]+=10
if view_yview[0]<center_y-5-80 view_yview[0]+=5

if view_angle[0]<10 view_angle+=10/32
if view_wview[0]>320 view_wview[0]-=10
if view_hview[0]>160 view_hview[0]-=5

draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_font(font0)
draw_set_color(make_color_hsv(random(255),random(255),255))
draw_text_transformed(view_xview[0]+view_wview[0]*0.5,view_yview[0]+view_hview[0]*0.3,"MISSION FAILED!!",1,1,-view_angle[0])
}

draw_set_color(c_olive)
draw_rectangle(-1,300,room_width+1,room_height+1,0)
draw_set_font(font1)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_color(c_black)
draw_text(8,304,"MISSION: "+global.mission)
draw_text(200,304,"GRENADES: "+string(grenades))
zeros=""
repeat (3-string_length(string(floor(time*1/60)))) zeros+="0"
draw_text(320,304,"TIME: "+zeros+string(floor(time*(1/60)))+" SEC")
zeros=""
repeat (16-string_length(string(floor(global.gamescore+levelscore)))) zeros+="0"
draw_text(420,304,"SCORE: "+zeros+string(global.gamescore+levelscore))

if alarm[0]>0
{
draw_set_color(make_color_hsv(random(255),random(255),255))
draw_set_font(font0)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_text_transformed(view_xview[0]+view_wview[0]*0.5,view_yview[0]+view_hview[0]*0.8,my_string,1,1,-view_angle[0])
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
bgm_FadeVol(global.song1,0,1000)
sleep(900)
fade_screen()
bgm_Stop(global.song1)
bgm_FadeVol(global.song1,1000,1000)
bgm_Play(global.song2,1)
room=rmMenu
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if !instance_exists(player) {fade_screen() if room=rmCustomLevel {with all instance_destroy() instance_create(x,y,loadlevel)} else room_restart() exit}
if !instance_exists(castle) {global.gamescore+=levelscore bgm_FadeVol(global.song1,0,2000) sleep(2000) bgm_Stop(global.song1) bgm_FadeVol(global.song1,1000,1) if room=finalcity bgm_Play(global.song3,1) else bgm_Play(global.song2,1) fade_screen() if room=rmCustomLevel room=rmMenu else room_goto_next()}
// --- end code ---
