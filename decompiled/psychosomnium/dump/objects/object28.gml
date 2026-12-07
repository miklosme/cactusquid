// object object28 (index 28)
// sprite: splash_screen
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bgm_init()
global.title=bgm_LoadMod("nintendo_heroes_.xm")
global.song=bgm_LoadMod("lost_behind_a_chimney.xm")
bgm_Play(global.title,1)
image_speed=0.05
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
bgm_Play(global.song,1)
bgm_Stop(global.title)
room_goto_next()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,0,0,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if alarm[0]<1 {bgm_FadeVol(global.title,0,1500) sound_play(die) image_speed=0.25 alarm[0]=120}
// --- end code ---
