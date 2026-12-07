// object propeller_spin (index 89)
// sprite: propeller_gun
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=6
if instance_exists(player) direction=point_direction(player.x,player.y,x,y) else direction=point_direction(320,360,x,y)-20+random(40)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=10
image_blend=make_color_hsv(120,200,150+random(75))
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();
