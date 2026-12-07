// object objBomb (index 28)
// sprite: sprGrenade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=90
energie=1000
gravity=0.05
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if life>0 life-=1 else {explode_walls() explode(x,y) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.solid=1 speed=0
// --- end code ---
