// object grenade (index 12)
// sprite: sprGrenade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
gravity=0.2
image_blend=c64_green
alarm[0]=160
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
dir=0
repeat (8)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=5
dir+=45
}
sound_play(explosion)
instance_destroy()
// --- end code ---

// ===== EVENT: collision with enemy (type=4, subtype=32) =====
// --- code action ---
if other.object_index=boss exit
dir=0
repeat (8)
{
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=5
dir+=45
}
sound_play(explosion)
instance_destroy()
with other
{
if object_index=pony {my_id=instance_create(x,y,deadpony) my_id.image_xscale=image_xscale}
instance_destroy()
repeat (8)
{
my_id=instance_create(x-10+random(20),y-10+random(20),blood)
my_id.direction=random(180)
my_id.speed=2+random(3)
}
repeat (3)
{
my_id=instance_create(x-5+random(10),y-5+random(10),hit)
my_id.image_blend=c64_red
}
sound_play(die)
}
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=1) =====
// --- code action ---
move_bounce_solid(0)
speed=speed*0.7
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
