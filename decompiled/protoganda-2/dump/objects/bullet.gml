// object bullet (index 3)
// sprite: sprBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
// --- end code ---

// ===== EVENT: collision with part (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
instance_create(x,y,hit)
if other.speed>0 exit
if enemy.on=0 exit
if other.energie>1 {other.energie-=1} else {with other
{
energie=0

dir=0
repeat (8)
{
my_id=instance_create(x,y,hit)
my_id.direction=dir
my_id.speed=4
my_id.image_speed=0.2
my_id.image_blend=c64_red
dir+=45
}

sound_play(explode1)
if round(random(3))<3
{
instance_destroy()
}
else {gravity=0.1 motion_add(random(180),random(3))}
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
