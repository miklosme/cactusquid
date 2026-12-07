// object gameplay (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-5 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dist=0
dir=0
ammo=30
grenades=10
deaths=0
global.my_score=0
draw_score=0
instance_create(x,y,camera)
global.time=0
global.move=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
restart_room()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(screen_clear) time+=1
global.time+=1
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
if instance_exists(player)
{
deaths=0
}
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
dir=0
dist=0
start_grenades=grenades
start_ammo=ammo
enemies=instance_number(enemy)
powerups=instance_number(powerup)
time=0
gunshots=0
grenadewaste=0
index=0
global.nextlevel=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font0)
draw_set_color(c_black)
draw_rectangle(view_xview[0]+490,view_yview[0]+28,view_xview[0]+600,view_yview[0]+48,0)
draw_rectangle(view_xview[0]+40,view_yview[0]+28,view_xview[0]+190,view_yview[0]+48,0)
draw_set_color(c64_red)
draw_text_transformed(view_xview[0]+490,view_yview[0]+20,"GUN:"+string(ammo),2,4,0)
if draw_score+100<global.my_score draw_score+=100 else draw_score=global.my_score
temp_score=""
repeat (12-string_length(string(draw_score))) temp_score+="0"
temp_score+=string(draw_score)
draw_text_transformed(view_xview[0]+40,view_yview[0]+20,"SCORE:"+temp_score,2,4,0)
draw_text_transformed(view_xview[0]+550,view_yview[0]+20,"GRE:"+string(grenades),2,4,0)
if index<15
{
index+=0.5
draw_sprite_tiled(sprFade,index,0,0)
}
// --- end code ---

// ===== EVENT: keypress F1 (type=9, subtype=112) =====
// --- code action ---
jbfmod_stop_song(1)
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=endlevel exit
screen_fade()
game_restart()
// --- end code ---
