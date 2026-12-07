// object pump (index 14)
// sprite: pumpspr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
//image_blend=background_color
image_xscale=2
image_yscale=2
if !instance_exists(player) alarm[0]=60
if room=room1 {global.saveroom=room1 global.type=P1}
image_speed=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,global.type)
my_id.vspeed=8
my_id.alarm[0]=15
my_id.active=0
my_id.persistent=1
image_speed=0.25
sound_play(expell)
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
