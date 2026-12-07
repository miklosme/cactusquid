// object character_select (index 40)
// sprite: portrait_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
choice=0
choices=2
image_speed=0
my_dir=180
my_x=640
reload=10
global.choice=0
vol=1
last=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(fade_out) exit
if vol>0 vol-=0.025
SS_SetSoundVol(global.song1,vol*10000)
// --- end code ---

// ===== EVENT: other room_end (type=7, subtype=5) =====
// --- code action ---
exit
SS_StopSound(global.song1)
SS_LoopSound(global.song2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
if my_x>360 my_x-=16
draw_sprite_ext(sprite_index,choice,round((my_x+lengthdir_x(320,my_dir))/8)*8,0,8,8,0,c_white,1)
draw_sprite_ext(sprite_index,last,round((my_x-lengthdir_x(320,my_dir))/8)*8,0,8,8,0,c_white,1)
if my_dir<180 my_dir+=10
// --- end code ---

// ===== EVENT: keypress right (type=9, subtype=39) =====
// --- code action ---
if my_dir=180 {last=choice sound_play(select2) my_dir=0 if choice<choices choice+=1 else choice=0}
// --- end code ---

// ===== EVENT: keypress left (type=9, subtype=37) =====
// --- code action ---
if my_dir=180 {last=choice sound_play(select2) my_dir=0 if choice>0 choice-=1 else choice=choices}
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if reload>0 exit
instance_create(0,0,fade_out)
//bgm_FadeVol(menu_obj.song,0,800)
global.choice=choice
// --- end code ---
