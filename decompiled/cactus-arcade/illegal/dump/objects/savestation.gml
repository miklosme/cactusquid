// object savestation (index 17)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_aqua else image_blend=global.color
// --- end code ---
// --- code action ---
reload=0
image_index=3
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if object6.savedroom=room sprite_index=31 else sprite_index=13
image_speed=0
image_alpha=0.5+random(0.5)
if image_index<3 image_index+=0.25
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if reload=1 exit else sound_play(savesound)
reload=1
alarm[0]=120
object6.savedroom=room
object6.armed=other.armed
object6.energie=other.energie
object6.limit=other.limit
sprite_index=sprite31
image_index=0
// --- end code ---
