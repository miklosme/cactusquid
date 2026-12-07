// object objJumpThrough (index 34)
// sprite: sprJumpThrough
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
instance_create(x,y,objJumpThrough2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>objWerewolfContra.y+23 {
solid=1
} else solid=0
// --- end code ---
