// object boss (index 13)
// sprite: -1
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if object_index=boss7 exit else instance_create(x,y,powerup)
game_play.my_score+=1
// --- end code ---
