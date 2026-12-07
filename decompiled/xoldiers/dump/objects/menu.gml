// object menu (index 24)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
select=0
option[0,0]="START GAME"
option[0,1]="CUSTOM LEVEL"
option[0,2]="HIGHSCORES"
option[0,3]="QUIT"
option[1,0]="NEW LEVEL"
option[1,1]="ONLINE LEVEL"
option[1,2]="LOCAL LEVEL"
option[1,3]="EDIT LEVEL"
layer=0
global.gamescore=0
set_automatic_draw(1)
index=0
stage=0
view_angle[0]=10

text[0]="LAST SCORE: "
text[1]="HIGHSCORE: "
text[2]="MOVE WITH ARROW KEYS!"
text[3]="SHOOT WITH Z!"
text[4]="TAKE COVER WITH X!"
text[5]="THROW GRENADES WITH C!"
text[6]="DESTROY CASTLES TO WIN!"
text[7]="GAME BY CACTUS AND TERRY!"
text[8]="MUSIC BY CURT COOL!"
current=0

if global.start=0
{
global.start=1
bgm_init()
global.song1=bgm_LoadMod("flies_in_my_eyes.mod")
global.song2=bgm_LoadMod("curt_cool_-_violence.mod")
global.song3=bgm_LoadMod("curt_cool_-_fusion.mod")
bgm_Play(global.song2,1)
}

global.offline=0
// --- end code ---

// ===== EVENT: other game_start (type=7, subtype=2) =====
// --- code action ---

// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_font(font2)
draw_set_halign(fa_center)
if stage<4 stage+=0.1
if floor(stage)<2 draw_set_color(c_black)
if floor(stage)=2 draw_set_color(c_dkgray)
if floor(stage)=3 draw_set_color(c_olive)
if floor(stage)=4 draw_set_color(c_orange)
draw_text_transformed(320,120,"XOLDIERS",2,2,0)

i=0
draw_y=150
draw_set_color(c_maroon)

draw_set_halign(fa_left)
draw_set_valign(fa_top)
draw_set_font(font0)

repeat (4)
{
draw_text(260,draw_y,option[layer,i]) if select=i draw_sprite_ext(sprPlayer,floor(index),240,draw_y+8,2,2,0,c_olive,1)
draw_y+=16
i+=1
}
index+=0.1
if index>=2 index=0 
draw_set_halign(fa_center)
draw_set_color(c_olive)
if current<8.98 current+=0.01 else current=0
if floor(current)=0 draw_text_transformed(308,draw_y+70,text[floor(current)]+string(global.lastscore),1,1,-view_angle[0])
if floor(current)=1 draw_text_transformed(308,draw_y+70,text[floor(current)]+string(global.highscore),1,1,-view_angle[0])
if floor(current)>1 draw_text_transformed(308,draw_y+70,text[floor(current)],1,1,-view_angle[0])
// --- end code ---

// ===== EVENT: keypress down (type=9, subtype=40) =====
// --- code action ---
if select<3 select+=1 else select=0
// --- end code ---

// ===== EVENT: keypress up (type=9, subtype=38) =====
// --- code action ---
if select>0 select-=1 else select=3
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if layer>0 select=0 else select=3
layer=0
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if select=0 and layer=1 {fade_screen() room=rmLevelEditor} 
if select=1 and layer=1 {fade_screen() room=rmLevelSelect} 
if select=2 and layer=1 {fade_screen() room=rmLevelLocal}
if select=3 and layer=1 {fade_screen() room=rmLevelLoad}
if select=0 and layer=0 {fade_screen() room_goto_next()} 
if select=1 and layer=0 {layer=1 select=0}
if select=2 and layer=0 {fade_screen() room=rmHighscores} 
if select=3 and layer=0 {bgm_FadeVol(global.song2,0,1000) sleep(800) fade_screen() game_end()}
// --- end code ---
