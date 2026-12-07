// object accountant (index 28)
// sprite: sprAccountant
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c64_orange
view_yview[0]=-400
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if view_yview[0]<0 view_yview[0]+=8
// --- end code ---
