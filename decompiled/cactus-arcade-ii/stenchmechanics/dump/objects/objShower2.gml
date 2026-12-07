// object objShower2 (index 25)
// sprite: sprShower
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=1
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit

if objPlayer.y<y+96 and objPlayer.y>y  and objPlayer.x>x-32 and objPlayer.x<x+32
{
add=floor(random(3))
if add=0 {addx=+4 addy=8}
if add=1 {addx=0 addy=0}
if add=2 {addx=-4 addy=-8}
my_id=instance_create(x+12+addx,y+32+addy,objWaterDrop)
my_id.direction=270-random(40)
my_id.speed=2
}
// --- end code ---
