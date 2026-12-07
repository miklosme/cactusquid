// object objFishCamera (index 81)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objHook) {
target=objHook
} else target=objFishing 

speed=point_distance(x,y,target.x,y)*0.1
direction=point_direction(x,y,target.x,y)
// --- end code ---
