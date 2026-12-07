// object hostile (index 10)
// sprite: -1
// mask: -1
// parent: temp
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
chance=floor(random(3))

if chance=0 
{
repeat ceil(random(3)) instance_create(320-80+random(160),240-80+random(160),bee)
}
if chance=1 
{
repeat ceil(random(12)) instance_create(320-100+random(200),240-100+random(200),fire2)
}

if chance=2 
{
repeat ceil(random(3)) instance_create(320-80+random(160),240-80+random(160),dino)
}
// --- end code ---
