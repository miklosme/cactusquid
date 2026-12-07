// object objEnemy2 (index 7)
// sprite: sprEnemy2Hit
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
if sprite_index=sprEnemy2Serve
{
if reload>0 {reload-=1 exit} else {
reload=100+random(100)
sound_play(hitsnd)
sprite_index=sprEnemy2Hit
image_index=0
image_speed=1
my_id=instance_create(x-24,y-32,objBall)
objBall.safe=0
objBall.player=1
instance_create(my_id.x,my_id.y,objSmack)
//if round(random(1))=0 objBall.topspinn=1
addspeed=round(random(1))
addspeed=0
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
objBall.hspeed=-10
if round(random(4))=2 objBall.topspinn=1
if round(random(4))=2 objBall.backspinn=1
instance_create(objBall.x,objBall.y,objSmack)
sprite_index=sprEnemy2Hit
objBall.safe=0
image_index=0
image_speed=1
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprEnemy2Hit image_speed=0
// --- end code ---
