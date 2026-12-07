// object highscorething (index 29)
// sprite: -1
// mask: -1
// parent: message
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
letter=0
sound_play(complete)
my_string="MISSION COMPLETE!#SCORE: "+string(global.my_score)+"#HISCORE: "+string(global.highscore)+"#TIME: "+string(round(global.time/60))+" SECONDS##GAME BY CACTUS#MUSIC BY GOTO8O/HT"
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
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
screen_fade()
if global.my_score>global.highscore submit_score()
game_restart()
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
screen_fade()
if global.my_score>global.highscore submit_score()
game_restart()
// --- end code ---
