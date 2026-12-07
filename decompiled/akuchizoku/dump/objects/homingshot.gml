// object homingshot (index 178)
// sprite: followspr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
image_xscale=4
image_yscale=4
homing=160
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if homing>0 
{
if instance_exists(player_obj) motion_add(point_direction(x,y,player_obj.x,player_obj.y),0.2) else speed+=0.2
homing-=1
}
else {if speed<8 speed+=0.2}
if speed>8 speed=8
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---
