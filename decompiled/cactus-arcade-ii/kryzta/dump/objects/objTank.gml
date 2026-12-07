// object objTank (index 0)
// sprite: sprTank
// mask: -1
// parent: objEnemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=1
reload=20
beam=0
breload=0
fraction=0
mine=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
instance_create(x,y,objMine)
sound_play(explode1)
objGameplay.destroyed+=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if point_distance(x,y,objPlayer.x,objPlayer.y)>200
{
motion_add(point_direction(x,y,objPlayer.x,objPlayer.y),0.1)
friction=0
}
else {friction=0.1 if reload>0 reload-=1 else {reload=100 sound_play(shoot1) my_id=instance_create(x,y,objBullet) my_id.direction=point_direction(x,y,objPlayer.x,objPlayer.y) my_id.parent=id my_id.speed=2}}
image_angle=direction
if speed>1 speed=1
if breload>0 breload-=1 else {beam=0}
if fraction<1 fraction+=0.05 else fraction=0
// --- end code ---

// ===== EVENT: collision with objTank (type=4, subtype=0) =====
// --- code action ---
motion_add(point_direction(other.x,other.y,x,y),0.2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(merge_color(c_red,c_white,0.9+random(0.1)))
draw_cube(x-(10-speed*2),y-(8-speed*2),x+(10-speed*2),y+(8-speed*2),0.02,image_angle)
// --- end code ---
