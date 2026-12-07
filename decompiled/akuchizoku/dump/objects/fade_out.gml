// object fade_out (index 19)
// sprite: fade2_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1001 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=1
image_speed=0.25
on=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if global.quit=1
{
global.quit=0
SS_StopSound(global.song1)
SS_StopSound(global.song2)
SS_StopSound(global.song3)
SS_StopSound(global.song4)
SS_StopSound(global.song5)
room=room1
exit
}

if global.gotolevel=-1
{
if room=the_hangar1 or room=the_hangar2 or room=the_hangar3
{
vol=1
repeat (100)
{
vol-=0.01
SS_SetSoundVol(global.song4,10000*vol)
sleep(1000/60)
}
SS_StopSound(global.song4)
SS_SetSoundVol(global.song4,10000)

if room=the_hangar1 SS_LoopSound(global.song2)
if room=the_hangar2 SS_LoopSound(global.song3)
if room=the_hangar3 SS_LoopSound(global.song5)
}
if room=room0 and global.completed>0 {SS_StopSound(global.song2) room_goto_next() exit}
if room=level2_room and global.completed>0 {SS_StopSound(global.song3) room_goto_next() exit}
if room=room4 and global.completed>0 {SS_StopSound(global.song5) room_goto_next() exit}
if room=room1 {SS_StopSound(global.song1) room_goto_next() exit}
if room=institute_intro or room=meeting_grant or room=the_hangar1 or room=hospital1 or room=the_hangar2 or room=hospital2 or room=the_hangar3 room_goto_next() else {if global.completed=1 {global.competed=-1 if global.story=1 {room_goto_next()} else {SS_LoopSound(global.song1) room=room1}} else room_restart()}
}
else
{
if room=room1
{
SS_StopSound(global.song1)
SS_LoopSound(global.nextsong)
room=global.gotolevel
}
else 
{
if global.completed=1
{
SS_StopSound(global.nextsong)
SS_LoopSound(global.song1) 
room=room1
}
else room_restart()
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_tiled_ext(sprite_index,image_index,x,y,4,4,c_white,1)
// --- end code ---
