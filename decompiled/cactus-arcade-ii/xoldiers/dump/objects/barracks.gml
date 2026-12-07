// object barracks (index 18)
// sprite: sprBarracks
// mask: -1
// parent: factory
// solid=1 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_teal
energie=10
reload=220
image_blend=c_maroon
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) or !instance_exists(castle) exit
if instance_number(enemysoldier)>100 exit
if reload>0 reload-=1 else {reload=220 instance_create(x+5,y+20,enemysoldier) instance_create(x+11,y+20,enemysoldier)}
// --- end code ---
