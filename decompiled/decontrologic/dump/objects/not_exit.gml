// object not_exit (index 22)
// sprite: exit_spr
// mask: -1
// parent: examine
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_text="I can't go now!#I just came here."
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.clogg=1 {instance_destroy() instance_create(x,y,real_exit)}
// --- end code ---
