// object longlegs (index 102)
// sprite: longlegs_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=-4
image_yscale=4
image_speed=0.3
energie=20
reload=100
dead=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x<-100 instance_destroy()
if energie<=0
{
if sprite_index=longlegs_spr
{
sound_play(launch)
image_index=1
sprite_index=longlegsdie
image_speed=0.175
hspeed=-4
}
if dead=0 and image_index>=13
{
repeat (8)
{
my_id=instance_create(x,y-27*4,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
player_create.shake=12 
sound_play(playerdie)
dead=1
repeat (4) {my_id=instance_create(x-16+random(32),y-27*4-12+random(24),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (16)
{
my_id=instance_create(x,y-27*4,blood_spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
dir=0
repeat (12)
{
my_id=instance_create(x,y-27*4,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
my_id.hspeed-=4
dir+=360/12
}
}
exit
}
if x>-100 x-=1 else instance_destroy()
if x<640
{
if reload>0 reload-=1 else reload=300
if reload>250 {if round(random(2))=0 {my_id=instance_create(x+4*4,y-25*4,smoke) my_id.gravity_direction=90 my_id.gravity=0.05+random(0.05)}}
if reload=75 {sound_play(expell2) repeat(4) {my_id=instance_create(x+12,y-76,blood_bubble) my_id.hspeed=3+random(3)}}
if reload=50 {sound_play(expell2) repeat(4) {my_id=instance_create(x+12,y-60,blood_bubble) my_id.hspeed=3+random(3)}}
if reload=25 {sound_play(expell2) repeat(4) {my_id=instance_create(x+12,y-44,blood_bubble) my_id.hspeed=3+random(3)}}
if reload=0 {sound_play(expell2) repeat(4) {my_id=instance_create(x+12,y-28,blood_bubble) my_id.hspeed=3+random(3)}}
}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=longlegsdie {image_speed=0}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
