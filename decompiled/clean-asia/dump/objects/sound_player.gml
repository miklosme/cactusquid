// object sound_player (index 17)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-10 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hitp=0
debris=0
draw_debris=0
alpha1=0
change=0
alpha2=0
draw_enemy=""
plaser=0
pgshot=0
combo_time=0
combo=0
combo_draw=0
chance=0
pgrenade=0
pexpl=0
tries=global.tries
text_dir=0
dead_alpha=0
dead_show=0
text_alpha=1
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
dead_show=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---

if instance_exists(results) or instance_exists(clear_china) exit
if tries>0
{
tries-=1
instance_create(320,400,global.my_player)
instance_create(x,y,screen_shake)
}
else
{
instance_create(x,y,credits)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if round(random(60))=1 and background_visible[0]=1 and global.level=1 instance_create(random(640),-100,house)
if pgshot=1 {pgshot=0 sound_play(gun_shoot)}
if hitp=1 {hitp=0 sound_play(hit)}
if plaser=1 {plaser=0 sound_play(laser_shoot)}
if pgrenade=1 {pgrenade=0 sound_play(grenade_snd)}
if pexpl=1 {pexpl=0 sound_play(expl_snd) sound_play(thunder)}
if !instance_exists(enemy) and !instance_exists(results)
{
/*if round(random(10))<7 
{
instance_create(x,y,emitter)
exit
}*/
change=1
if global.level=1 
{
if chance=0 instance_create(320,-200,metal_ship1)//instance_create(320,-200,heart) 
if chance=1 instance_create(320,-200,metal_ship2)//instance_create(320,-200,cross)
if chance=2 instance_create(320,-200,metal_ship3)//{instance_create(160,-200,small_cross) instance_create(320,-200,small_cross) instance_create(480,-200,small_cross)}
if chance=3 instance_create(320,-200,metal_ship4)//instance_create(320,-200,ring)
if chance=4 instance_create(320,-200,metal_ship5)
if chance=5 instance_create(320,-200,metal_ship6)
if chance=6 instance_create(320,240,results)
chance+=1
}
if global.level=0
{
if chance=0 instance_create(320,-200,cross)//instance_create(320,-200,heart) 
if chance=1 instance_create(320,-200,heart)//instance_create(320,-200,cross)
if chance=2 {instance_create(320,-200,small_cross) instance_create(120,-200,small_cross) instance_create(520,-200,small_cross)} //{instance_create(160,-200,small_cross) instance_create(320,-200,small_cross) instance_create(480,-200,small_cross)}
if chance=3 instance_create(320,-200,ring)//instance_create(320,-200,ring)
if chance=4 instance_create(320,-200,squares_big)
if chance=5 instance_create(320,-200,satellite)
if chance=6 instance_create(320,-200,squares)
if chance=7 instance_create(320,240,results) 
chance+=1
}
}
if keyboard_check(ord('X'))=0 or !instance_exists(player)
{
debris=0
}
else 
{
debris=0
with shot
{
if dangerous=0 and attract=1 sound_player.debris+=1
}
}
if draw_debris<debris draw_debris+=1
if draw_debris>debris draw_debris=debris
if change=1
{
if alpha2>0 alpha2-=0.02 else
{
change=0
if instance_exists(small_cross) draw_enemy="MINIMAL/CROSS"
if instance_exists(cross) draw_enemy="NOMINAL/CROSS"
if instance_exists(heart) draw_enemy="ABOMINAL/HEART"
if instance_exists(ring) draw_enemy="LUMINAL/RING"
if instance_exists(squares) draw_enemy="SCEPTICAL/SQUARES"
if instance_exists(squares_big) draw_enemy="RADICAL/CUBE"
if instance_exists(satellite) draw_enemy="DIVISIONAL/SATELLITE"
if instance_exists(metal_ship1) draw_enemy="MECHANICAL/SCOUT"
if instance_exists(metal_ship2) draw_enemy="MECHANICAL/VESSEL"
if instance_exists(metal_ship3) draw_enemy="MECHANICAL/SHIP"
if instance_exists(metal_ship4) draw_enemy="MECHANICAL/CARRIER"
if instance_exists(metal_ship5) draw_enemy="MECHANICAL/CRUISER"
if instance_exists(metal_ship6) draw_enemy="MECHANICAL/WAR PLANE"
if instance_exists(results) draw_enemy=""
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha1<1 alpha1+=0.01
if change=0 and alpha2<1 alpha2+=0.01
if instance_exists(player) {if player.x>382 and player.y>401 {if text_alpha>0 text_alpha-=0.05} else {if text_alpha<1 text_alpha+=0.05}} else {if text_alpha<1 text_alpha+=0.05}

if !instance_exists(player) and dead_show=1
{
draw_set_font(font7)
if tries=9 my_text="WARNING:#ONLY NINE SHIPS LEFT!"
if tries=8 my_text="WARNING:#ONLY EIGHT SHIPS LEFT!"
if tries=7 my_text="WARNING:#ONLY SEVEN SHIPS LEFT!"
if tries=6 my_text="WARNING:#ONLY SIX SHIPS LEFT!"
if tries=5 my_text="WARNING:#ONLY FIVE SHIPS LEFT!"
if tries=4 my_text="WARNING:#ONLY FOUR SHIPS LEFT!"
if tries=3 my_text="WARNING:#ONLY THREE SHIPS LEFT!"
if tries=2 my_text="WARNING:#ONLY TWO SHIPS LEFT!"
if tries=1 my_text="WARNING:#ONLY ONE SHIP LEFT!"
if tries=0 my_text="WARNING:#NO VITAL SIGNS#DETECTED!"
text_dir+=5
if dead_alpha<1 and alarm[0]>20 dead_alpha+=0.025
if alarm[0]<20 dead_alpha=alarm[0]*0.05
draw_set_alpha(dead_alpha)
draw_set_halign(fa_center)
draw_set_valign(fa_center)
draw_set_color(c_black)
draw_text(320,241,my_text)
draw_text(320,239,my_text)
draw_text(321,240,my_text)
draw_text(319,240,my_text)
draw_set_color(make_color_hsv(57,255,180+lengthdir_x(40,text_dir)))
draw_text(320,240,my_text)
draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_alpha(1)
}
draw_set_font(font0)
draw_set_color(c_white)
if global.my_player=player1
{
draw_set_alpha(alpha1*text_alpha)
if draw_debris<10 draw_text(390,430,"DEBRIS:00"+string(draw_debris)+"/100")
if draw_debris>=10 and draw_debris<100 draw_text(390,430,"DEBRIS:0"+string(draw_debris)+"/100")
if draw_debris>=100 draw_text(390,430,"DEBRIS:"+string(draw_debris)+"/100")
draw_set_font(font8)
draw_set_color(c_ltgray)
draw_text(394,465,"S:"+string(global.game_score))
draw_text(486,465,"HS:"+string(global.highscore))
}
else
{
draw_set_alpha(alpha1*text_alpha)
if !instance_exists(player2)
{
draw_text(390,430,"DEBRIS:000/100")
draw_set_font(font2)
draw_text(398,414,"WEAPON ENERGY LEVEL: 0")
draw_set_font(font8)
draw_set_color(c_ltgray)
draw_text(394,465,"S:"+string(global.game_score))
draw_text(486,465,"HS:"+string(global.highscore))
}
else
{
if frac(player2.elec/100)<0.1 draw_text(390,430,"DEBRIS:00"+string(player2.elec-(floor(player2.elec/100))*100)+"/100")
if frac(player2.elec/100)>=0.1 draw_text(390,430,"DEBRIS:0"+string(player2.elec-(floor(player2.elec/100))*100)+"/100")
draw_set_font(font2)
draw_text(398,414,"WEAPON ENERGY LEVEL:"+string(floor(player2.elec/100)))
draw_set_font(font8)
draw_set_color(c_ltgray)
draw_text(394,465,"S:"+string(global.game_score))
draw_text(486,465,"HS:"+string(global.highscore))
}
}
draw_set_alpha(alpha2)
draw_set_color(c_red)
draw_set_font(font0)
draw_text(32,24,"ENEMY:"+draw_enemy)
draw_set_alpha(1)
if combo_time>0
{
combo_time-=1
if combo_time=90 combo_dir=90
if combo_time<=90 and combo>=6 {if combo>32 {global.game_score+=combo*50000 sound_play(combo_snd) instance_create(x,y,screen_shake)} else global.game_score+=combo*10000 my_id=instance_create(x,y,combo_text) my_id.draw_combo=combo combo=0}
if combo_time<=90 and combo<6 {combo_time=0 combo=0}
}
if !instance_exists(player1) exit
if player1.ammo>0
{
draw_set_alpha(alpha1*text_alpha)
draw_set_font(font2)
draw_set_color(c_white)
gun_text=string(player1.weapon)+":"
if player1.ammo>=100 gun_text+=string(player1.ammo)
if player1.ammo<100 and player1.ammo>10 gun_text+="0"+string(player1.ammo)
if player1.ammo<10 gun_text+="00"+string(player1.ammo)
gun_text+="/"+string(player1.limit)
draw_text(398,414,gun_text)
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if !instance_exists(restart_game) instance_create(x,y,restart_game)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if dead_alpha>=1 and dead_show=1 alarm[0]=20
// --- end code ---
