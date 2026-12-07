// object objWake (index 7)
// sprite: sprBedSleeping
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.125
alarm[0]=120
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_index=0
sprite_index=sprBedRise
image_speed=0.25
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprBedRise 
{
sprite_index=sprBed
instance_create(x+8,y,objPlayer)
}
// --- end code ---
