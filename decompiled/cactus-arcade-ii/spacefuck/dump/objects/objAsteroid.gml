// object objAsteroid (index 25)
// sprite: sprComet
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=16
image_yscale=16
image_speed=0
// --- end code ---

// ===== EVENT: collision with objShot (type=4, subtype=21) =====
// --- code action ---
dir=0
repeat (8)
{
my_id=instance_create(x,y,objSmoke)
my_id.direction=dir
my_id.speed=16
dir+=45
}
if image_index<2
{
my_id=instance_create(x,y,objAsteroid)
my_id.vspeed=-4
my_id.hspeed=hspeed
my_id.image_index=image_index+1
my_id=instance_create(x,y,objAsteroid)
my_id.vspeed=4
my_id.image_index=image_index+1
my_id.hspeed=hspeed
}
instance_destroy()
with other instance_destroy()
sound_play(blow)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-40 instance_destroy()
// --- end code ---
