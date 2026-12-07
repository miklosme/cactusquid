// object screen_clear (index 17)
// sprite: -1
// mask: -1
// parent: message
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
letter=0
sound_play(complete)
if gameplay.gunshots>0 or gameplay.grenadewaste>0 enemyscore=((gameplay.enemies-instance_number(enemy))*400)/(gameplay.gunshots+gameplay.grenadewaste) else enemyscore=gameplay.enemies*350
powerupscore=(gameplay.powerups-instance_number(powerup))*100
enemyscore=round(enemyscore)
if !instance_exists(powerup) powerupscore+=5000
if !instance_exists(enemy) and gameplay.enemies>0 enemyscore+=8000
if gameplay.enemies-instance_number(enemy)>gameplay.gunshots+gameplay.grenadewaste enemyscore+=((gameplay.enemies-instance_number(enemy))-(gameplay.gunshots+gameplay.grenadewaste))*2500
timescore=10000-gameplay.time
if timescore>8500 timescore+=(timescore-8500)*25
deathscore=-500*gameplay.deaths
if deathscore=0 deathscore=2000
ammoscore=-20*gameplay.gunshots
if ammoscore=0 ammoscore=1000
grenadescore=-50*gameplay.grenadewaste
if grenadescore=0 grenadescore=1000
my_string="KILLS: "+string(enemyscore)+"#POWERUPS: "+string(powerupscore)+"#TIME: "+string(timescore)+"#DEATHS: "+string(deathscore)+"#GUNSHOTS: "+string(ammoscore)+"#GRENADES: "+string(grenadescore)+"#TOTAL: "+string(enemyscore+powerupscore+timescore+deathscore+ammoscore+grenadescore)
global.my_score+=enemyscore+powerupscore+timescore+deathscore+ammoscore+grenadescore
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c64_red)
draw_rectangle(view_xview[0]+200,view_yview[0]+100,view_xview[0]+440,view_yview[0]+380,0)
draw_set_color(c64_orange)
draw_rectangle(view_xview[0]+206,view_yview[0]+108,view_xview[0]+434,view_yview[0]+372,1)
draw_rectangle(view_xview[0]+206,view_yview[0]+109,view_xview[0]+434,view_yview[0]+371,1)
draw_rectangle(view_xview[0]+207,view_yview[0]+110,view_xview[0]+433,view_yview[0]+370,1)
draw_rectangle(view_xview[0]+207,view_yview[0]+111,view_xview[0]+433,view_yview[0]+369,1)
if letter<string_length(my_string) {letter+=0.5 if frac(letter)=0 sound_play(type)}
draw_text_transformed(view_xview[0]+216,view_yview[0]+124,string_copy(my_string,1,letter),2,4,0)
/*enemyscore=(gameplay.enemies-instance_number(enemy))*100
powerupscore=(gameplay.powerups-instance_number(powerup))*100
timescore=10000-gameplay.time
deathscore=-500*gameplay.deaths
ammoscore=-20*gameplay.gunshots
grenadescore=-50*gameplay.grenadewaste*/
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if letter<string_length(my_string) letter=string_length(my_string) else
{
screen_fade()
if room=room_last {jbfmod_close() sleep(500) game_end()} else room_goto_next()
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if letter<string_length(my_string) letter=string_length(my_string) else
{
global.nextlevel=1
screen_fade()
if room=room_last {jbfmod_close() sleep(500) game_end()} else room_goto_next()
}
// --- end code ---
