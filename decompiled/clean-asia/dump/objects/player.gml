// object player (index 67)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with new_enemy (type=4, subtype=114) =====
// --- code action ---
if start>0 exit
if speed>0 {with other instance_destroy() exit}
if image_index=9 exit
instance_destroy()
// --- end code ---
