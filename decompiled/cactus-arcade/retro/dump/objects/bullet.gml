// object bullet (index 1)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=random(360)
image_xscale=1+random(1)
image_yscale=image_xscale
if gameplay.homing>0 and distance_to_object(instance_nearest(x,y,enemies))<150 motion_add(point_direction(x,y,instance_nearest(x,y,enemies).x,instance_nearest(x,y,enemies).y),1)
if speed>12 speed=12
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();
