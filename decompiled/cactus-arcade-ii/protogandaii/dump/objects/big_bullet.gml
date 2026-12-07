// object big_bullet (index 8)
// sprite: sprEBullet
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
alarm[0]=10
on=0
image_blend=c64_red
image_speed=0.25
sound_play(chargesnd)
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if image_xscale<scale {alarm[0]=10 image_xscale+=2 image_yscale+=4} else {sound_play(launch) on=1 direction=point_direction(x,y,enemy.x,enemy.y) speed=8}
// --- end code ---

// ===== EVENT: collision with part (type=4, subtype=0) =====
// --- code action ---
if scale>0 scale-=1 else {instance_destroy() my_id=instance_create(x,y,hit) my_id.image_blend=c64_red}
with other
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
instance_destroy()
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
if image_xscale>2
{
image_xscale-=2
image_yscale-=4
image_blend=c64_orange
draw_snap()
image_xscale+=2
image_yscale+=4
image_blend=c64_red
}
// --- end code ---
