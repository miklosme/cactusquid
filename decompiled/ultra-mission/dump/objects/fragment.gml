// object fragment (index 8)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir_add=-30+random(60)
speed=2+random(2)
number=3+floor(random(5))
direction=random(360)
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 {reload-=1 exit}
reload=3
direction+=dir_add
instance_create(x,y,miniexplosion)
if number>0 number-=1 else instance_destroy()
// --- end code ---
