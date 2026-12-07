// object bee (index 8)
// sprite: sprite8
// mask: -1
// parent: hostile
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1
hit=0
scale=0.5+random(0.5)
if !sound_isplaying(bee_sound) sound_loop(bee_sound)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_stop(bee_sound)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(tedfuzz) {speed=1 exit}
if point_distance(x,y,tedfuzz.x,tedfuzz.y)>30
{
speed=1
direction=point_direction(x,y,tedfuzz.x,tedfuzz.y)
}
else
{
speed=0
}
image_xscale=scale+random(0.1)
image_yscale=scale+random(0.1)
image_angle=direction-120
// --- end code ---

// ===== EVENT: collision with coconut (type=4, subtype=19) =====
// --- code action ---
if other.speed>0
{
repeat 10 instance_create(x-60+random(120),y-60+random(120),blood)
instance_destroy()
}
// --- end code ---

// ===== EVENT: collision with tedfuzz (type=4, subtype=0) =====
// --- code action ---
if hit=0
{
other.message="Ted: Aaarh! Stupid bird!!#Ouch!"
other.message_time=120
hit=1
}
if hit=1 and other.message_time=0
{
speed=1
with other
{
instance_destroy()
repeat 10 instance_create(x-40+random(80),y-40+random(80),blood)
sound_play(explode)
}
}
// --- end code ---
