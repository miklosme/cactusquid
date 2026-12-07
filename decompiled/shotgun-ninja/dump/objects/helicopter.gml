// object helicopter (index 11)
// sprite: sprHelicopter
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if room=level1 {x-=200 hspeed=4} else {jbfmod_init(3,16) jbfmod_load_song(1,"influensa.mod") jbfmod_set_master_volume(255) jbfmod_play_song(1)}
image_blend=c64_orange
background_color=c64_navy
alarm[0]=6
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if room=level1 sound_play(heli)
alarm[0]=6
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x=320 {my_id=instance_create(x,y,player) my_id.vspeed=-4 sound_play(jump)}
if x>640 instance_destroy()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if room=menuscreen {screen_fade() room_goto_next()}
// --- end code ---

// ===== EVENT: keypress escape (type=9, subtype=27) =====
// --- code action ---
if room=menuscreen {screen_fade() jbfmod_close() sleep(500) game_end()}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if room=menuscreen {screen_fade() room_goto_next()}
// --- end code ---
