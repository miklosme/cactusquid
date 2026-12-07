// object pony (index 22)
// sprite: sprPony
// mask: -1
// parent: enemy1
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=3
image_speed=0.5
hspeed=6
image_blend=c64_orange
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x+64*image_xscale,y+1) {hspeed=-hspeed image_xscale=-image_xscale}
if !place_free(x+hspeed,y) {hspeed=-hspeed image_xscale=-image_xscale}
// --- end code ---

// ===== EVENT: collision with bullet2 (type=4, subtype=20) =====
// --- code action ---
if energie>0 
{
energie-=1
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
else 
{
energie-=1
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
my_id=instance_create(x,y,deadpony) 
my_id.image_xscale=image_xscale 
instance_destroy()
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with expl (type=4, subtype=13) =====
// --- code action ---
if energie>0 
{
energie-=1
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
else 
{
energie-=1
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
my_id=instance_create(x,y,deadpony) 
my_id.image_xscale=image_xscale 
instance_destroy()
}
with other instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
if energie>0 
{
energie-=1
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
else 
{
energie-=1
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
my_id=instance_create(x,y,deadpony) 
my_id.image_xscale=image_xscale 
instance_destroy()
}
with other instance_destroy()
// --- end code ---
