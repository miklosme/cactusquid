// object objCannon (index 8)
// sprite: sprCannon
// mask: -1
// parent: objDangerous
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=point_direction(x,y,384,384)
reload=120
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
target=instance_nearest(x,y,objPlayer)
image_angle=point_direction(x,y,target.x,target.y)
if reload>0 reload-=1 else {
reload=120
my_id=instance_create(x+lengthdir_x(16,image_angle),y+lengthdir_y(16,image_angle),objEnemyBullet)
my_id.direction=image_angle
my_id.speed=3
my_id.image_angle=my_id.direction
}
// --- end code ---
