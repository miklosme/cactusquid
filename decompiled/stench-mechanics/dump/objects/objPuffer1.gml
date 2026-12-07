// object objPuffer1 (index 4)
// sprite: sprPuffer1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else reload=90-10+random(20)
if reload<10
{
my_id=instance_create(x,y-72,objSmoke)
my_id.direction=75+random(30)
my_id.speed=1+random(3)
}
// --- end code ---
