// object bturret (index 10)
// sprite: turret
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload<100
{
if frac(reload*0.1)=0 
{
my_id=instance_create(x+lengthdir_x(16,image_angle),y+lengthdir_y(16,image_angle),enemybullet)
my_id.speed=3
my_id.direction=image_angle
}
image_angle+=turn
}
if reload>0 reload-=1 else reload=300
if instance_exists(target)
{
x=target.x
y=target.y
}
else {instance_destroy()}
// --- end code ---
