// object objNext (index 3)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gameover=0
wait=180
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if gameover=1 {
if wait>0 wait-=1 else {
bgm_Stop(global.song)
bgm_Close()
sleep(300)
game_end()
}
}
// --- end code ---

// ===== EVENT: keypress C (type=9, subtype=67) =====
// --- code action ---
if room=rmIntro1 room_goto_next() else {
if gameover=0 {
bgm_FadeVol(global.song,0,2000)
gameover=1
}
}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if room=rmIntro1 room_goto_next() else {
if gameover=0 {
bgm_FadeVol(global.song,0,2000)
gameover=1
}
}
// --- end code ---
