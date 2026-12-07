// object cluster (index 20)
// sprite: sprite26
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
vspeed=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_height+32 instance_destroy()
// --- end code ---

// ===== EVENT: collision with spike (type=4, subtype=21) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
instance_destroy()
dir=45
repeat (4)
{
my_i=instance_create(x,y,spike)
my_i.direction=dir
dir+=90
}
sound_play(cluster_sound)
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
instance_destroy()
dir=45
repeat (4)
{
my_i=instance_create(x,y,spike)
my_i.direction=dir
dir+=90
}
sound_play(cluster_sound)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
