// object grenade_shot (index 68)
// sprite: sprite52
// mask: -1
// parent: enemy_projectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
bounce=0
image_speed=0.25
image_blend=c_yellow
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();
