// object objEsc (index 25)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1000 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bgm_Init()
global.song=bgm_Load("mentalblock.mod")
bgm_Play(global.song,1)
alpha=1
global.nextroom=rmLevel1
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
alpha=1
if room=rmLevel1 global.nextroom=rmLevel2
if room=rmLevel2 global.nextroom=rmLevel3
if room=rmLevel3 global.nextroom=rmLevel4
if room=rmLevel4 global.nextroom=rmIntro1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if alpha>0 {
alpha-=0.05
draw_set_alpha(alpha)
draw_set_color(c_white)
draw_rectangle(0,0,room_width,room_height,0)
draw_set_alpha(1)
draw_set_color(c_black)
}
// --- end code ---

// ===== EVENT: keypress N (type=9, subtype=78) =====
// --- code action ---
if keyboard_check(vk_control) and keyboard_check(vk_shift) {
if room=rmBetween room=global.nextroom else room=rmBetween
}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
bgm_FadeVol(global.song,0,2000)
sleep(2000)
bgm_Stop(global.song)
bgm_Close()
sleep(300)
game_end()
// --- end code ---
