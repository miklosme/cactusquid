// object rocket (index 18)
// sprite: sprite12
// mask: -1
// parent: bosspiece
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
homing=100
energie=0
speed=3
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
number=3+round(random(5))
dir=random(360)
repeat (number)
{
sound_play(sound3)
my_id=instance_create(x,y,expl)
my_id.direction=dir
my_id.speed=4+random(12)
dir+=360/number
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player) motion_add(point_direction(x,y,player.x,player.y),0.05) else speed+=0.05
if speed>3 speed=3
image_angle=direction
image_blend=make_color_hsv(120,75,180+random(55))
if round(random(3))=1 instance_create(x,y,smoke)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if !instance_exists(player) instance_destroy()
// --- end code ---
