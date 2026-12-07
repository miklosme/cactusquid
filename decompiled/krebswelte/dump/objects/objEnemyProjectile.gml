// object objEnemyProjectile (index 13)
// sprite: sprShot
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
life=100
energie=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<view_xview[0] or x>view_xview[0]+view_wview[0] or y<view_yview[0] or y>view_yview[0]+view_hview[0] instance_destroy()
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=2) =====
// --- code action ---
with other {explode(x,y) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objWall (type=4, subtype=1) =====
// --- code action ---
if other.solid=0 exit
if other.energie>1+(energie*0.25) other.energie-=1+(energie*0.25) else {with other {explode(x,y) alarm[0]=3000 solid=0 image_index+=5}} 
instance_destroy()
instance_create(x,y,objSmoke)
// --- end code ---
