// object objPlayer (index 33)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if global.easy=1 and global.gameover=0 and global.restart=0
{
global.invincible=100
global.add=0
if object_index=objPlayer4 instance_create(x,y,objPlayer3)
if object_index=objPlayer3 instance_create(x,y,objPlayer2)
if object_index=objPlayer2 instance_create(x,y,objPlayer1)
}
// --- end code ---
