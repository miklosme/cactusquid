// object number (index 43)
// sprite: sprite16
// mask: sprite17
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
global.unlock=0
global.current=-1
hit=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if global.current=image_index {sound_play(deny) global.current=-1}
hit=0
// --- end code ---

// ===== EVENT: collision with player_obj (type=4, subtype=0) =====
// --- code action ---
if hit=0
{
with number hit=0
hit=1
if image_index=global.current+1 {alarm[0]=290 global.current=image_index if global.current<14 sound_play(approve)} else {sound_play(deny) global.current=-1}
if global.current=14 {sound_play(completed) with hiddenvert on=0}
}
// --- end code ---
