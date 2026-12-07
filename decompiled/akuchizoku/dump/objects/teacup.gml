// object teacup (index 100)
// sprite: teacup_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.2
reload=100
my_dir=0
my_y=y
hspeed=-2
energie=10
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x>690 {energie=10 exit}
if energie<=0
{
if y<380 
{

if sprite_index=teacup_spr
{
player_create.shake=8
dir=0
instance_create(x,y,pickuprocket)
repeat (8)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}

sound_play(playerdie)
sprite_index=teacuptip
image_index=1
image_speed=0.25
gravity=0.2
}

}
else
{
if sprite_index=teacuptip
{
player_create.shake=6 
sound_play(hitground)
sprite_index=teacupground
image_index=1
image_speed=0.25
hspeed=-4
vspeed=0
gravity=0
}
}
exit
}
if reload>0 reload-=1 else reload=100
if reload=20 or reload=25 or reload=30
{
sound_play(shortshot)
my_id=instance_create(x-54,y-16,small_blood)
my_id.hspeed=-6
}
if reload=0 or reload=5 or reload=10
{
sound_play(shortshot)
my_id=instance_create(x-54,y+2,small_blood)
my_id.hspeed=-6
}
if x<-100 instance_destroy()
y=my_y+lengthdir_x(80,my_dir)
my_dir+=1
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
if sprite_index=teacuptip image_speed=0
if sprite_index=teacupground image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
