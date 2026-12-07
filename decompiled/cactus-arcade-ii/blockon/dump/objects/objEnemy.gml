// object objEnemy (index 10)
// sprite: sprPlayer
// mask: mskPlayer
// parent: objHazard
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=-1+round(random(1))*2
image_speed=0.1
image_xscale=hspeed
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x+image_xscale*10,y+1) or !place_free(x+hspeed*4,y) hspeed=-hspeed
image_xscale=hspeed
// --- end code ---
