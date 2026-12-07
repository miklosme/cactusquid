// object objCancerBat (index 22)
// sprite: sprCancerBat
// mask: -1
// parent: objCancer
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) {speed=0 exit}
if sprite_index=sprCancerBat
{
if objPlayer.x<x+96 and objPlayer.x>x-96 and objPlayer.y>y-48 and objPlayer.y<y+48
{
image_speed=0.15
vspeed=0.5
}
}
if sprite_index=sprCancerBatFly
{
motion_add(point_direction(x,y,objPlayer.x,objPlayer.y)-10+random(20),0.1)
if speed>1 speed=1
}
// --- end code ---

// ===== EVENT: collision with objProjectile (type=4, subtype=3) =====
// --- code action ---
explode(x,y+4)
repeat (1+round(random(5)))
{
my_id=instance_create(x+8,y+8,objCoin)
my_id.vspeed=-1-random(0.5)
my_id.direction=random(360)
my_id.value=my_id.value*2
}
instance_destroy()
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
sprite_index=sprCancerBatFly
// --- end code ---
