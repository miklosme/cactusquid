// object objMine (index 15)
// sprite: sprMine
// mask: -1
// parent: parEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
with other {explode(x,y) instance_destroy()}
instance_destroy()
// --- end code ---
