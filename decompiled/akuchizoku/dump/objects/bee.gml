// object bee (index 16)
// sprite: bee_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
my_dir=random(360)
energie=4
reload=90-round(random(15))
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if sprite_index=deadbee
{
if image_index<6 image_index+=0.5
if y>=420-random(16) {gravity=0 if vspeed>0 {vspeed=0 if player_create.shake<6 player_create.shake=6} hspeed=-4}
if x<-60 instance_destroy()
exit
}
if energie<=0
{
player_create.shake=6
sound_play(expell)
hspeed=1
sprite_index=deadbee
image_speed=0
gravity=0.2
gravity_direction=270
image_index=0
depth=-2
dir=0
repeat (12)
{
my_id=instance_create(x,y,redsmoke)
my_id.direction=dir
my_id.speed=2
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
exit
}
if x<-60 {instance_destroy() exit}
if reload>0 reload-=1 else {reload=30 my_id=instance_create(x+24,y+8,small_blood) my_id.gravity=0.1}
if speed>3 speed=3
y+=lengthdir_x(1,my_dir)
my_dir+=4
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
