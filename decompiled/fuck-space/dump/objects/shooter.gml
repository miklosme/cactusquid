// object shooter (index 33)
// sprite: sprite23
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-101 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
energie=12
image_xscale=8
image_yscale=8
image_speed=0
vspeed=-2

alarm[0]=60
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
if image_speed>0 exit
dir=45
repeat 4
{
my_bull=instance_create(x,y,enemy_bullet_all_dir)
my_bull.direction=dir
dir+=90
}
alarm[0]=80
sound_play(boss_shoot)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index=15 instance_destroy()
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
energie-=1 
if energie<1 {image_speed=0.5 vspeed=1}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if y<-32 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
