// object objLevel (index 6)
// sprite: sprite15
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if !variable_global_exists("seed") global.seed=0
global.seed+=1
if global.random=1 random_set_seed(global.seed)
create_level()
image_speed=0
room_persistent=1
sound_play(rmstart)
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
exit
with all {instance_destroy()}
instance_create(320,240,objLevel)
// --- end code ---
