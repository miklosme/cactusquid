// object objAsteroidsGameplay (index 26)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=30
no=20
time=30
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=time
time-=1
if no>0 
{
no-=1 
my_id=instance_create(800,random(480),objAsteroid)
my_id.hspeed=-4-random(8)
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if no<=0 and !instance_exists(objAsteroid) room_goto_next()
// --- end code ---
