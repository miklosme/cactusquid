// object enemy_wgun (index 60)
// sprite: sprite24
// mask: sprite9
// parent: egun
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=100
on=0
reload=0
target=instance_nearest(x,y,piece)
image_speed=0 image_index=0
image_angle=270
my_dir=0
dir_change=1
rate=3
image_blend=c_red
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
my_id=instance_create(x,y,gun_pick_up)
my_id.image_angle=image_angle
my_id.image_blend=image_blend
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if on=1 {alarm[0]=160 on=0} else {on=1 alarm[0]=200}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=270+(45*dir_change)+lengthdir_y(45,my_dir)
my_dir+=dir_change*rate
if on=1
{
if reload>0 reload-=1 else
{
reload=8
my_id=instance_create(x+lengthdir_x(36,image_angle),y+lengthdir_y(36,image_angle),enemy_bullet)
my_id.direction=image_angle
my_id.image_angle=image_angle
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
