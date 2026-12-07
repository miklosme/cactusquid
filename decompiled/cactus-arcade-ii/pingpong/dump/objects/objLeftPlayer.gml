// object objLeftPlayer (index 0)
// sprite: sprLeftPlayerServe
// mask: sprLeftPlayerHitbox
// parent: -100
// solid=0 visible=1 depth=100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.35
amount=0
gauge=0
if global.hard=1 room_speed=60
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objBall) exit
if sprite_index=sprLeftPlayerHit and image_speed>0 and image_index<=3 and objBall.hspeed<0
{
if place_meeting(x,y,objBall)
{
if objBall.safe=0 exit
if gauge=6 and objBall.y<y-6 and global.mode=0 {
global.supers+=1
global.superstotal+=1
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
objBall.direction=point_direction(objBall.x,objBall.y,objTable.x+250,objTable.y+50)
objBall.speed=24
objBall.smokeball=1
draw_rectangles(x,y)
sound_play(hitsnd)
instance_create(objBall.x,objBall.y,objSmack)
objBall.player=0
objBall.safe=0
objBall.gravity=0
objBall.topspinn=1
gauge=0
exit
}
gauge+=1
objBall.player=0
sound_play(hitsnd)
objBall.hspeed=12-keyboard_check(vk_left)*3+keyboard_check(vk_right)*4
if keyboard_check(vk_up) objBall.topspinn=1
if keyboard_check(vk_down) objBall.backspinn=1
instance_create(objBall.x,objBall.y,objSmack)
objBall.safe=0
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=sprLeftPlayerHit image_speed=0
// --- end code ---

// ===== EVENT: keypress Z (type=9, subtype=90) =====
// --- code action ---
if sprite_index=sprLeftPlayerServe
{
sound_play(hitsnd)
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
my_id=instance_create(x+24,y-32,objBall)
objBall.safe=0
objBall.player=0
instance_create(my_id.x,my_id.y,objSmack)
if keyboard_check(vk_up) objBall.topspinn=1
//if keyboard_check(vk_down) objBall.backspinn=1
my_id.direction=point_direction(my_id.x,my_id.y,objTable.x+250,objTable.y+50)
my_id.hspeed=5+keyboard_check(vk_left)
}


if sprite_index=sprLeftPlayerHit and image_speed=0
{
if place_meeting(x,y,objBall)
{
if objBall.safe=0 exit
if gauge=6 and objBall.y<y-6 and global.mode=0 {
global.supers+=1
global.superstotal+=1
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
objBall.direction=point_direction(objBall.x,objBall.y,objTable.x+250,objTable.y+50)
objBall.speed=24
objBall.gravity=0
objBall.smokeball=1
draw_rectangles(x,y)
sound_play(hitsnd)
instance_create(objBall.x,objBall.y,objSmack)
objBall.player=0
objBall.safe=0
objBall.topspinn=1
gauge=0
exit
}
objBall.player=0
sound_play(hitsnd)
gauge+=1
draw_set_font(font0)
objBall.hspeed=12-keyboard_check(vk_left)*3+keyboard_check(vk_right)*4
if keyboard_check(vk_up) {objBall.topspinn=1}
if keyboard_check(vk_down) {objBall.backspinn=1}
instance_create(objBall.x,objBall.y,objSmack)
objBall.safe=0
}
}
if image_speed=0
{
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
}
// --- end code ---

// ===== EVENT: keypress A (type=9, subtype=65) =====
// --- code action ---
if sprite_index=sprLeftPlayerServe
{
sound_play(hitsnd)
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
my_id=instance_create(x+24,y-32,objBall)
objBall.safe=0
objBall.player=0
instance_create(my_id.x,my_id.y,objSmack)
if keyboard_check(vk_up) objBall.topspinn=1
//if keyboard_check(vk_down) objBall.backspinn=1
my_id.direction=point_direction(my_id.x,my_id.y,objTable.x+250,objTable.y+50)
my_id.hspeed=5+keyboard_check(vk_left)
}


if sprite_index=sprLeftPlayerHit and image_speed=0
{
if place_meeting(x,y,objBall)
{
if objBall.safe=0 exit
if gauge=6 and objBall.y<y-6 and global.mode=0 {
global.supers+=1
global.superstotal+=1
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
objBall.direction=point_direction(objBall.x,objBall.y,objTable.x+250,objTable.y+50)
objBall.speed=24
objBall.gravity=0
objBall.smokeball=1
draw_rectangles(x,y)
sound_play(hitsnd)
instance_create(objBall.x,objBall.y,objSmack)
objBall.player=0
objBall.safe=0
objBall.topspinn=1
gauge=0
exit
}
objBall.player=0
sound_play(hitsnd)
gauge+=1
draw_set_font(font0)
objBall.hspeed=12-keyboard_check(vk_left)*3+keyboard_check(vk_right)*4
if keyboard_check(vk_up) {objBall.topspinn=1}
if keyboard_check(vk_down) {objBall.backspinn=1}
instance_create(objBall.x,objBall.y,objSmack)
objBall.safe=0
}
}
if image_speed=0
{
sprite_index=sprLeftPlayerHit
image_index=0
image_speed=1
}
// --- end code ---
