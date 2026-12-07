// object objMine (index 6)
// sprite: sprMine
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
life=1000
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=draw_get_alpha()
if life>0 life-=1 else {instance_create(x,y,hit) instance_destroy()}
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=3) =====
// --- code action ---
dir=image_angle
repeat (8)
{
my_id=instance_create(x,y,objHit)
my_id.direction=dir
my_id.speed=4
dir+=45
}
if other.energie>5 other.energie-=5 else {other.mine=0 with other instance_destroy()}
instance_destroy()
sound_play(explode1)
// --- end code ---
