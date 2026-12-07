// object dino (index 13)
// sprite: sprite10
// mask: -1
// parent: hostile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.1
image_angle=random(10)
hit=0
image_xscale=0.5+random(0.5)
image_yscale=0.5+random(0.5)
sound_play(dino_sound)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(tedfuzz) {speed=2 exit}
direction=point_direction(x,y,tedfuzz.x,tedfuzz.y)
if point_distance(x,y,tedfuzz.x,tedfuzz.y)>40 speed=1.5 else speed=0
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
tedfuzz.message="Ouch!? Stupid dino!!"
tedfuzz.message_time=120
hit=1
}
if hit=1 and other.message_time=0
{
with other
{
repeat 10
instance_create(x-60+random(120),y-60+random(120),blood)
instance_destroy()
sound_play(explode)
}
}
// --- end code ---
