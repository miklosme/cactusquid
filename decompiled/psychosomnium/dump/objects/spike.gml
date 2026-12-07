// object spike (index 13)
// sprite: sprSpike
// mask: -1
// parent: dangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
x+=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if player.x>x-4 and player.x<x+4 and player.y>y {if vspeed=0 {sound_play(spikefall) my_id=instance_create(x+4,y,death) my_id.on=0 my_id.image_index=19} vspeed=4}
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
