// object eye (index 43)
// sprite: sprite26
// mask: -1
// parent: boss
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=1 image_blend=c_red else image_blend=global.color
image_xscale=0
image_yscale=0
image_angle=180
start=0
hurt=0
energie=150
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_xscale<1
{
if start=1
{
image_xscale+=0.02
image_yscale+=0.02
}
exit
}

if instance_exists(player) 
{
if hurt=0 image_angle=point_direction(x,y,player.x,player.y) else 
{
if hurt>2 hurt-=1
if hurt=2 and image_angle>point_direction(x,y,player.x,player.y) image_angle-=3 else hurt=0
}
}
image_alpha=0.5+random(0.5)
image_xscale=0.9+random(0.1)
image_yscale=0.9+random(0.1)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
with (other) action_kill_object();
// --- code action ---
if other.direction<180 image_angle-=10+random(4) else image_angle+=10+random(4)
if energie>0 energie-=1 else instance_destroy()

hurt=10
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
energie=150
// --- end code ---
