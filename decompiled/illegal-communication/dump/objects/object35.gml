// object object35 (index 35)
// sprite: sprite19
// mask: -1
// parent: wall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if global.colors=0 image_blend=global.color
if !instance_exists(board) instance_create(688,88,board)
if board.start=0 
{
with turret on=0 
with barrier on=1
}
// --- end code ---
