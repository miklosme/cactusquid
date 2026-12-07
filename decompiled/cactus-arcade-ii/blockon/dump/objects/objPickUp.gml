// object objPickUp (index 3)
// sprite: sprPickup
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.2+random(0.1)
image_index=random(10)
dir=random(360)
image_angle=random(360)
y+=9
my_dir=0
repeat (8)
{
my_id=instance_create(x,y,objParticle)
my_id.direction=my_dir
my_id.speed=1
my_dir+=45
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
dir+=3
y+=lengthdir_x(0.175,dir)
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=4) =====
// --- code action ---
if visible=1
{
visible=0
dir=0
sound_play(pickup)
repeat (8)
{
my_id=instance_create(x,y,objParticle)
my_id.direction=dir
my_id.speed=1
dir+=45
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_angle=random(360)
// --- end code ---
