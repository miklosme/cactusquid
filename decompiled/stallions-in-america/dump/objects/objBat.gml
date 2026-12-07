// object objBat (index 17)
// sprite: sprBatFly
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=2+random(2)
image_xscale=2+random(2)
image_speed=0.5
image_blend=global.zombiecolor
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if floor(random(4))=1 instance_create(x,y,objAmmo)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(objPlayer) motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.1) else motion_add(direction,0.1)
if speed>image_xscale speed=image_xscale
image_angle=-hspeed*10
// --- end code ---

// ===== EVENT: collision with objBat (type=4, subtype=17) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.2)
// --- end code ---

// ===== EVENT: collision with objBullet (type=4, subtype=10) =====
// --- code action ---
if other.on=0 exit
other.on=0
sound_play(explode2)
repeat(3) instance_create(x-8+random(16),y-8+random(16),objExplosion)
repeat(5) {my_id=instance_create(x-8+random(16),y-8+random(16),objBlood) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=5}
repeat(3) {my_id=instance_create(x-8+random(16),y-20+random(40),objChunk) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.speed=random(5) my_id.vspeed=-abs(my_id.vspeed) my_id.image_blend=image_blend}
instance_destroy()
// --- end code ---
