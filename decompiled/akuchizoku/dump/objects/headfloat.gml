// object headfloat (index 101)
// sprite: headfloat_spr
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.15
energie=2
/*phase=0
limit1=0
limit2=0
limit3=0
myvspeed1=0
myvspeed2=0
myvspeed3=0*/
my_dir=random(360)
hspeed=-8
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if energie<=0
{
repeat (3)
{
my_id=instance_create(x,y,coin)
my_id.speed=2+random(4)
my_id.direction=random(360)
}
sound_play(expell)
dir=0
player_create.shake=6
repeat (6)
{
my_id=instance_create(x-8,y,blood_splat)
my_id.direction=dir
my_id.speed=2
dir+=360/6
}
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
instance_destroy()
exit
}
if x<-80 instance_destroy()

y+=lengthdir_x(2,my_dir)
my_dir+=4

exit
if phase=0 and x<limit1
{
vspeed=myvspeed1
phase+=1
}

if phase=1 and x<limit2
{
vspeed=myvspeed2
phase+=1
}

if phase=2 and x<limit3
{
vspeed=myvspeed3
phase+=1
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
