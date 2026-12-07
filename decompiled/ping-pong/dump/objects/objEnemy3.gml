// object objEnemy3 (index 6)
// sprite: sprEnemy3Hit
// mask: sprRightPlayerHitbox
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
reload=100+random(100)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=sprEnemy3Serve
{
if reload>0 {reload-=1 exit} else {
reload=100+random(100)
sound_play(hitsnd)
sprite_index=sprEnemy3Hit
image_index=0
image_speed=1
my_id=instance_create(x-24,y-32,objBall)
objBall.safe=0
objBall.player=1
instance_create(my_id.x,my_id.y,objSmack)
//if round(random(1))=0 objBall.topspinn=1
addspeed=round(random(1))
//if keyboard_check(vk_down) objBall.backspinn=1
my_id.hspeed=-(5+addspeed)
}
}
if !instance_exists(objBall) exit
if objBall.smokeball=1 exit
if place_meeting(x,y,objBall) and objBall.hspeed>0 and round(random(4))=2 and objBall.safe=1
{
sound_play(hitsnd)
objBall.player=1
if objBall.x<x+24 objBall.hspeed=-12
if objBall.vspeed>-1 objBall.hspeed=-13
if objBall.x<x-30 objBall.hspeed=-9
if (objBall.x>x+24 or objBall.vspeed>0.5) and vspeed>-2.5objBall.hspeed=-15
if objBall.vspeed>0 objBall.vspeed=-objBall.vspeed
instance_create(objBall.x,objBall.y,objSmack)
sprite_index=sprEnemy3Hit
objBall.safe=0
image_index=0
image_speed=1
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprEnemy3Hit image_speed=0
// --- end code ---
