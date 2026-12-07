// object new_enemy (index 114)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: collision with p2_bullet (type=4, subtype=66) =====
// --- code action ---
if energie-other.energie>0 {energie-=other.energie with other instance_destroy() exit}
global.game_score+=500 instance_destroy()
// --- end code ---

// ===== EVENT: collision with shot (type=4, subtype=8) =====
// --- code action ---
if other.dangerous=0 exit
if energie>1 energie-=1 else {global.game_score+=500 instance_destroy()}
with other instance_destroy()
// --- end code ---
