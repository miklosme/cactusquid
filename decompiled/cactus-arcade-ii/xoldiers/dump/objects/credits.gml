// object credits (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text="THE WAR HAS COME TO AN END!###HOWEVER, WAR NEVER ENDS!###SOON WE WILL FIND A NEW ENEMY!###AND SO, WAR SHALL REVIVE!###YOU ARE A TRUE XOLDIER!###WITHOUT YOU NOTHING IS POSSIBLE!###YOU WILL FIGHT FOR US!###UNTIL EVERYTHING IS DESTROYED!#########GAME BY CACTUS AND TERRY###MUSIC BY CURT COOL"
vspeed=-0.4
set_automatic_draw(1)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_halign(fa_center)
draw_set_valign(fa_top)
draw_set_font(font0)
draw_set_color(c_orange)
draw_text_transformed(x,y,my_text,2,2,0)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
bgm_FadeVol(global.song3,0,1000)
sleep(900)
fade_screen()
bgm_Stop(global.song3)
bgm_FadeVol(global.song3,1000,1000)
if global.gamescore>global.highscore submit_scores()
bgm_Play(global.song2,1)
room=rmMenu
// --- end code ---
