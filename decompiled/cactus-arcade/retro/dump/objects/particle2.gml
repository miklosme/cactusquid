// object particle2 (index 7)
// sprite: sprite8
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
change=-0.01-random(0.05)
life=1.5
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life>0 life+=change else instance_destroy()
image_angle+=change*60
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();
