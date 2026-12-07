// object tvhead (index 26)
// sprite: sprite0
// mask: sprite0
// parent: npc
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
spr1=tvhead1_spr
spr2=tvhead2_spr
image_speed=0.2
sprite_index=spr1
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 {player.shake=0.5 reload-=1} else sprite_index=spr1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !type=global.type exit
draw_sprite_camera()
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if point_distance(x,y,player.x,player.y)<10 and global.type=type {if sprite_index=spr1 {with hiddenvert on=0 sound_play(scream) sprite_index=spr2 reload=490}}
// --- end code ---
