// object level1_end (index 124)
// sprite: sprite177
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1001 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=1
image_speed=0.2
on=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if on=0
{
/*vol=1*/
repeat (100)
{
//vol-=0.01
//SS_SetSoundVol(global.song2,10000*vol)
sleep(1000/60)
}
//SS_StopSound(global.song2)*/
SS_SetSoundVol(global.song2,10000)
SS_SetSoundVol(global.song4,10000)
SS_LoopSound(global.song4)
room_goto_next()
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_tiled_ext(sprite_index,image_index,x,y,4,4,c_white,1)
// --- end code ---
