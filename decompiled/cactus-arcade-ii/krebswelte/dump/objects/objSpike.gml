// object objSpike (index 16)
// sprite: sprSpikeExtend
// mask: -1
// parent: parEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if objPlayer.x<x+8 and objPlayer.x>x-8 {if image_index<4 image_index+=0.5} else {if image_index>0 image_index-=0.5}
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
with other {explode(x,y) instance_destroy()}
// --- end code ---
