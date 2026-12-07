// object big_bug (index 21)
// sprite: sprite29
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=2
image_speed=0.5
global.bug=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x+hspeed*2,y) 
{
hspeed=-hspeed
image_xscale=hspeed/2
}
// --- end code ---

// ===== EVENT: collision with throwing_star (type=4, subtype=5) =====
// --- code action ---
other.hit=1
hspeed=0
sprite_index=dead_bug
global.bug=1
// --- end code ---
