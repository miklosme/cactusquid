// object objMultiPlayerP1 (index 13)
// sprite: sprLeftPlayerServe
// mask: sprLeftPlayerHitbox
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
amount=0
gauge=0
image_xscale=-1
sprite_index=global.p1sprite
if sprite_index=sprLeftPlayerHit image_xscale=1
serve=get_serve()
sprite_index=serve
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objMultiplayerBall) exit
if sprite_index=global.p1sprite and image_speed>0 and image_index<=3 and objMultiplayerBall.hspeed<0
{
if place_meeting(x,y,objMultiplayerBall)
{
if objMultiplayerBall.safe=0 exit
objMultiplayerBall.player=0
sound_play(hitsnd)
if global.controls=0 objMultiplayerBall.hspeed=12-keyboard_check(vk_left)*3+keyboard_check(vk_right)*4 else objMultiplayerBall.hspeed=12
if keyboard_check(vk_up) objMultiplayerBall.topspinn=1
if keyboard_check(vk_down) objMultiplayerBall.backspinn=1
instance_create(objMultiplayerBall.x,objMultiplayerBall.y,objSmack)
objMultiplayerBall.safe=0
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=global.p1sprite image_speed=0
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if sprite_index=serve
{
sound_play(hitsnd)
sprite_index=global.p1sprite
image_index=0
image_speed=1
my_id=instance_create(x+24,y-32,objMultiplayerBall)
objMultiplayerBall.safe=0
objMultiplayerBall.player=0
instance_create(my_id.x,my_id.y,objSmack)
if keyboard_check(ord("T")) objMultiplayerBall.topspinn=1
//if keyboard_check(ord("G")) objMultiplayerBall.backspinn=1
my_id.direction=point_direction(my_id.x,my_id.y,objTable.x+250,objTable.y+50)
if global.controls=0 my_id.hspeed=5+keyboard_check(ord("F")) else my_id.hspeed=5
}


if sprite_index=global.p1sprite and image_speed=0
{
if place_meeting(x,y,objMultiplayerBall)
{
if objMultiplayerBall.safe=0 exit
objMultiplayerBall.player=0
sound_play(hitsnd)
gauge+=1
draw_set_font(font0)
if global.controls=0 objMultiplayerBall.hspeed=12-keyboard_check(ord("F"))*3+keyboard_check(ord("H"))*4 else objMultiplayerBall.hspeed=12 
if keyboard_check(ord("T")) {objMultiplayerBall.topspinn=1}
if keyboard_check(ord("G")) {objMultiplayerBall.backspinn=1}
instance_create(objMultiplayerBall.x,objMultiplayerBall.y,objSmack)
objMultiplayerBall.safe=0
}
}
if image_speed=0
{
sprite_index=global.p1sprite
image_index=0
image_speed=1
}
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if sprite_index=serve
{
sound_play(hitsnd)
sprite_index=global.p1sprite
image_index=0
image_speed=1
my_id=instance_create(x+24,y-32,objMultiplayerBall)
objMultiplayerBall.safe=0
objMultiplayerBall.player=0
instance_create(my_id.x,my_id.y,objSmack)
if keyboard_check(ord("T")) objMultiplayerBall.topspinn=1
//if keyboard_check(ord("G")) objMultiplayerBall.backspinn=1
my_id.direction=point_direction(my_id.x,my_id.y,objTable.x+250,objTable.y+50)
if global.controls=0 my_id.hspeed=5+keyboard_check(ord("F")) else my_id.hspeed=5
}


if sprite_index=global.p1sprite and image_speed=0
{
if place_meeting(x,y,objMultiplayerBall)
{
if objMultiplayerBall.safe=0 exit
objMultiplayerBall.player=0
sound_play(hitsnd)
gauge+=1
draw_set_font(font0)
if global.controls=0 objMultiplayerBall.hspeed=12-keyboard_check(ord("F"))*3+keyboard_check(ord("H"))*4 else objMultiplayerBall.hspeed=12 
if keyboard_check(ord("T")) {objMultiplayerBall.topspinn=1}
if keyboard_check(ord("G")) {objMultiplayerBall.backspinn=1}
instance_create(objMultiplayerBall.x,objMultiplayerBall.y,objSmack)
objMultiplayerBall.safe=0
}
}
if image_speed=0
{
sprite_index=global.p1sprite
image_index=0
image_speed=1
}
// --- end code ---
