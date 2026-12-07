// object objExit (index 23)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=intro {bgm_FadeVol(global.song1,0,500) bgm_FadeVol(global.song2,0,500) sleep(500) bgm_Stop(global.song1) bgm_Stop(global.song2) bgm_Unload() screen_fade() game_end()}
else
{
if room=gameplay or room=practice or room=multiplayer {bgm_FadeVol(global.song2,0,500) sleep(500) screen_fade() bgm_Stop(global.song2) room=intro} else {bgm_FadeVol(global.song1,0,500) bgm_FadeVol(global.song2,0,500) sleep(500) bgm_Stop(global.song1) bgm_Stop(global.song2) screen_fade() room=intro}
}
// --- end code ---
