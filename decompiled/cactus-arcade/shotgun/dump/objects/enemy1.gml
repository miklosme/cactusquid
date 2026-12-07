// object enemy1 (index 2)
// sprite: sprEnemyStill
// mask: sprEnemyStill
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=c64_orange
image_speed=0.25
alarm[0]=90
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
alarm[0]=45
if vspeed>0 or instance_exists(screen_clear) exit
hspeed=-1+floor(random(3))
if abs(hspeed)>0 sprite_index=sprEnemyMove else sprite_index=sprEnemyStill
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(screen_clear) {hspeed=0 image_speed=0 vspeed=0 gravity=0 exit}
if abs(hspeed)>0 {if !place_free(x+hspeed*2,y) hspeed=-hspeed}
if place_free(x,y+vspeed+1)
{
sprite_index=sprEnemyAir gravity=0.25
hspeed=0
}
else
{
if vspeed>0 {gravity=0 sprite_index=sprEnemyStill move_contact_solid(direction,speed+2) vspeed=0}
}
// --- end code ---

// ===== EVENT: collision with expl (type=4, subtype=13) =====
// --- code action ---
instance_destroy()
with other instance_destroy()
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
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
instance_destroy()
with other instance_destroy()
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
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y>room_height+60 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
