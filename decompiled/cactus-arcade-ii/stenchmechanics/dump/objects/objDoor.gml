// object objDoor (index 16)
// sprite: sprDoor
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
if !instance_exists(objPlayer) exit
if point_distance(x,y,objPlayer.x,objPlayer.y)<100 image_index=7
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if point_distance(x,y,objPlayer.x,objPlayer.y)<100
{
if image_index<7 image_index+=1
}
else
{
if image_index>0 image_index-=1
}
// --- end code ---
