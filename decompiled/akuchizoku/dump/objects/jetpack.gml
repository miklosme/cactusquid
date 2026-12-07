// object jetpack (index 115)
// sprite: jetpack_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0
on=0
shot=0
energie=2
my_x=240
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
if sprite_index=jetpack_spr
{
sound_play(hitsplode)
sound_play(hitground)
repeat (8)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
instance_create(x,y,pickuprocket)
repeat (4) {my_id=instance_create(x-16+random(32),y-12+random(24),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
player_create.shake=12
dir=0
repeat (12)
{
my_id=instance_create(x-8,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
sprite_index=jetpack_dead
image_index=1
image_speed=0.175
}
speed=0
exit
}
if on=0
{
if x>my_x {x-=4} else {on=1}
exit
}
direction=75
if speed<4 speed+=0.2
if image_index=2 image_index=1 else image_index=2
if round(random(1))=0 instance_create(x+16,y,smoke)
if instance_exists(player)
{
if x<player.x image_xscale=-4 else image_xscale=4
if y<player.y and y>player.y-64 and shot=0
{
shot=1
sound_play(expell2)
my_id=instance_create(x-28,y-12,blood_missile)
my_id.hspeed=-image_xscale
}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=jetpack_dead instance_destroy()
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-100 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---

// ===== EVENT: keypress space (type=9, subtype=32) =====
// --- code action ---
energie=0
// --- end code ---
