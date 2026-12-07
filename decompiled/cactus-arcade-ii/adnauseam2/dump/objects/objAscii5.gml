// object objAscii5 (index 20)
// sprite: sprAscii5
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
vspeed=9.5
friction=0.15
image_speed=0.15
energie=72
image_blend=c_black
reload=0
dir_add=0
dir=270
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if vspeed=0
{
if dir_add<358 dir_add+=0.5 else dir_add=0
my_id=instance_create(x,y,objAsciiBullet)
my_id.direction=dir
my_id.speed=4
if x<320 dir+=dir_add else dir-=dir_add
friction=0
}
// --- end code ---
