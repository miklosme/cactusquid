// object loadobj (index 79)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=1

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite222,0,320,240,2,2,0,c_white,1)
screen_refresh()
SS_Init()
global.song1=SS_LoadSound("s5men.ogg")
global.song2=SS_LoadSound("s6lv1.ogg")
global.song3=SS_LoadSound("s1lv3.ogg")
global.song4=SS_LoadSound("song2.ogg")
global.song5=SS_LoadSound("s4lv3.ogg")
room_goto_next()
global.difficulty=0
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=room1 exit
if !instance_exists(fade_out) {global.quit=1 instance_create(x,y,fade_out)}
exit
SS_StopSound(global.song1)
SS_StopSound(global.song2)
SS_StopSound(global.song3)
SS_StopSound(global.song4)
SS_StopSound(global.song5)
SS_FreeSound(global.song1)
SS_FreeSound(global.song2)
SS_FreeSound(global.song3)
SS_FreeSound(global.song4)
SS_FreeSound(global.song5)
display_reset()
sleep(3000)
game_end()
// --- end code ---
