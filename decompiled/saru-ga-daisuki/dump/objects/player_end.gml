// object player_end (index 24)
// sprite: walk_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
hspeed=2
image_speed=0.2
alarm[0]=100
alarm[1]=150
alarm[2]=225
// --- end code ---

// ===== EVENT: alarm[2] (type=2, subtype=2) =====
// --- code action ---
room_goto_next()
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
instance_create(doctor.x-26,doctor.y-24,gf2_m)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0
hspeed=0
image_index=0
instance_create(x+16,y-32,gf_m)
// --- end code ---
