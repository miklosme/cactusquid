// object grenader (index 69)
// sprite: sprite53
// mask: sprite9
// parent: egun
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
on=0
reload=200
target=instance_nearest(x,y,piece)
image_speed=0 image_index=0
image_angle=270
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=0
repeat (12)
{
my_id=instance_create(x,y,grenade_shot)
my_id.direction=dir
my_id.speed=2
dir+=360/12
}
sound_player.pexpl=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on=1 {alarm[0]=160 on=0} else {on=1 alarm[0]=200}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1 else
{
reload=300
dir=45
repeat(4)
{
my_id=instance_create(x,y,grenade)
my_id.direction=dir
my_id.speed=7
dir+=90
}
}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if instance_exists(target)
{
x=target.x
y=target.y
}
else instance_destroy()
draw_my_sprite()
// --- end code ---
