// object objAnimal (index 34)
// sprite: sprAnimalWalk
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
alarm[0]=30+random(60)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
action=floor(random(4))
if action=0
{
hspeed=-1+round(random(1))*2
image_speed=0.25
sprite_index=sprAnimalWalk
}
if action=1
{
image_index=0
hspeed=0
image_speed=0.5
sprite_index=sprAnimalBreathe
}
if action=2
{
image_index=0
hspeed=0
image_speed=0.5
sprite_index=sprAnimalPeek
}
if action=3
{
hspeed=0
image_speed=0
image_index=0
sprite_index=sprAnimalWalk
}
alarm[0]=45+random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !place_free(x+hspeed,y) hspeed=-hspeed
if sprite_index=sprAnimalPeek and image_index>0 and image_index<16
{
my_id=instance_create(x,y-48,objSmoke)
my_id.direction=70+random(40)
my_id.speed=1+random(1)
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprAnimalWalk exit
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
