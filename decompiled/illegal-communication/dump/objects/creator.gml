// object creator (index 14)
// sprite: sprite10
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color
image_speed=0
image_index=4
time=140
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_create(x+24,y+32,player) image_index=0
sound_play(create)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
if image_index<4 image_index+=0.5
if object6.savedroom=room and !instance_exists(player) {if time>0 time-=1 else {instance_create(x+24,y+32,player) image_index=0 sound_play(create)}} else time=140
// --- end code ---
