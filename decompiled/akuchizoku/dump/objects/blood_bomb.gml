// object blood_bomb (index 39)
// sprite: cross_spr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=-3 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
out=0
image_xscale=4
image_yscale=4
image_speed=0.2+random(0.1)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
if out=1 exit
my_id=instance_create(x,y,blood_splat)
my_id.vspeed=-1
dir=random(360)
repeat 6
{
my_id=instance_create(x,y,small_blood)
my_id.direction=dir
my_id.speed=2
dir+=60
}
repeat (4)
{
my_id=instance_create(x,y,blood_spark)
my_id.direction=random(360)
my_id.speed=4+random(6)
}
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=4) =====
// --- code action ---
instance_destroy()
player_create.shake=6 
sound_play(select2)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x>0 exit
out=1 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
