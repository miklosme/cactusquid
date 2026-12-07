// object rocket (index 9)
// sprite: sprRocket
// mask: -1
// parent: ebullet
// solid=0 visible=1 depth=-5 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
image_speed=0
image_blend=c64_orange
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(player)
{
motion_add(point_direction(x,y,player.x,player.y),0.2)
if speed>4 speed=4
}
else {if speed<4 speed+=0.2}
randomize()
if round(random(4))=2 {my_id=instance_create(x,y,hit) my_id.image_blend=c64_brown}
image_index=direction*(1/45)
// --- end code ---

// ===== EVENT: collision with big_bullet (type=4, subtype=8) =====
// --- code action ---
instance_destroy()
sound_play(explode2)
my_id=instance_create(x,y,hit)
my_id.image_blend=c64_orange
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=3) =====
// --- code action ---
instance_destroy()
sound_play(explode2)
my_id=instance_create(x,y,hit)
my_id.image_blend=c64_orange
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
