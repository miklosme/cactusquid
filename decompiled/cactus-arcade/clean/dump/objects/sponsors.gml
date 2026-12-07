// object sponsors (index 71)
// sprite: sprite54
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
on=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if on=0
{
if x<320 
{
hspeed=point_distance(x,y,320,y)/16
if hspeed<1 hspeed=1
}
else 
{
if hspeed=1 {hspeed=0 alarm[0]=200}
}
}
else
{
if x<5000 
{
hspeed=point_distance(x,y,320,y)/12
if hspeed<1 hspeed+=0.1
}
}
// --- end code ---
