// object front_plane (index 12)
// sprite: planepiece2_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
gravity=0.1
gravity_direction=270
image_speed=0.25
hspeed=-2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>420 and vspeed>0
{
instance_destroy()
repeat (16)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=6+random(4)
}
player_create.shake=8
sound_play(explode)
dir=0
repeat (4) instance_create(x-48+random(96),y-16+random(64),fire)
repeat (12)
{
my_id=instance_create(x,y,smoke)
my_id.direction=dir
my_id.speed=3
my_id.hspeed-=4
my_id.gravity=0.1
my_id.gravity_direction=90
dir+=360/12
}
}
// --- end code ---
