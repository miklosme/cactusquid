// object objBlock (index 1)
// sprite: sprBlock
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=16
image_blend=c_black
// --- end code ---

// ===== EVENT: mouse left_button (type=6, subtype=0) =====
// --- code action ---
if room=rmIntro1 or room=rmIntro2 instance_destroy()
// --- end code ---
