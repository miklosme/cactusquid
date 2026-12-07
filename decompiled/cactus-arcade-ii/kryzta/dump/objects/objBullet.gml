// object objBullet (index 2)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=draw_get_alpha()
// --- end code ---

// ===== EVENT: collision with objEnemy (type=4, subtype=3) =====
// --- code action ---
if other.id=parent exit
if other.energie>0 other.energie-=1 else
{
with other {my_id=instance_create(x,y,objExplode) my_id.image_angle=direction instance_destroy()}
}
my_id=instance_create(x,y,objHit)
my_id.image_angle=direction
instance_destroy()
sound_play(hit)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
