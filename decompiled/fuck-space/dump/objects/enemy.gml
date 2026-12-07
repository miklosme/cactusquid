// object enemy (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if x>-32 and y>-32 and x<672 and y<488 and instance_exists(player) {game_play.my_score+=1 exit}
// --- end code ---
