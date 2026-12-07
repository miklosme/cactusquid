// object objBanana (index 30)
// sprite: sprBanana
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
with other {explode(x,y) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
instance_create(x,y,objSmoke)
instance_destroy()
// --- end code ---
