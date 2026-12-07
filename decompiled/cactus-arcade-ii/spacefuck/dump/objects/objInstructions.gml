// object objInstructions (index 28)
// sprite: sprInstructions
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=8
image_yscale=8
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if image_index<5 {with all image_index+=1} else room=after
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
if image_index<5 {with all image_index+=1} else room=after
// --- end code ---
