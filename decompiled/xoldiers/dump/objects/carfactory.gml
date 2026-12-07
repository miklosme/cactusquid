// object carfactory (index 11)
// sprite: sprCarFactory
// mask: -1
// parent: factory
// solid=1 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c_teal
energie=10
reload=120
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) or !instance_exists(castle) exit
if reload>0 reload-=1 else {controller.sh2=1 reload=120 instance_create(x,y+8,car)}
// --- end code ---
