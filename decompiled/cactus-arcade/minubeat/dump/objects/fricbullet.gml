// object fricbullet (index 11)
// sprite: sprite16
// mask: -1
// parent: ebullet
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=random(360)
start=0
friction=0.1
target=0
speed2=4
image_speed=0
image_index=global.inverted
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle+=3
if speed=0 and gameplay.alarm[0]=1
{
friction=0
if instance_exists(player) and target=1 direction=point_direction(x,y,player.x,player.y)
speed=speed2
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
 instance_destroy()
// --- end code ---
