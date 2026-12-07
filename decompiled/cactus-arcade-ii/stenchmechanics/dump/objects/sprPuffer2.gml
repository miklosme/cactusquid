// object sprPuffer2 (index 6)
// sprite: sprPuffer2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
reload=random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else reload=270-10+random(20)
if reload<10
{
my_id=instance_create(x,y+48,objSmoke)
my_id.direction=255+random(30)
my_id.speed=1+random(2)
my_id.gravity_direction=90
my_id.gravity=0.025
}
// --- end code ---
