// object objSpike (index 6)
// sprite: sprSpike
// mask: -1
// parent: objHazard
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.1)
image_index=random(10)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if objPlayer.x>x-8 and objPlayer.x<x+8 and objPlayer.y>y
{
if vspeed<1 vspeed=1
gravity=0.1
}
// --- end code ---

// ===== EVENT: collision with objBlock (type=4, subtype=1) =====
// --- code action ---
if speed>0 instance_destroy()
// --- end code ---
