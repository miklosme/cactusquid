// object objAmmo (index 30)
// sprite: sprAmmo
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_blend=global.playercolor
image_xscale=3
image_yscale=5
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objPlayer) exit
if point_distance(x,y,objPlayer.x,objPlayer.y)<128
{
direction=point_direction(x,y,objPlayer.x,objPlayer.y)
if speed<16 speed+=0.5
image_xscale=3+speed*0.25
image_angle=direction
}
// --- end code ---

// ===== EVENT: collision with objPlayer (type=4, subtype=25) =====
// --- code action ---
sound_play(pickup)
instance_create(x,y,objSmoke)
global.ammo+=10
instance_destroy()
// --- end code ---
