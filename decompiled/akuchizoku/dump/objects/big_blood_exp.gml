// object big_blood_exp (index 57)
// sprite: blooddrop3_spr
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.15
image_index=random(3)
image_xscale=4
image_yscale=4
life=65
gravity_direction=270
gravity=0.025
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>450 
{
instance_destroy()
dir=random(360)
repeat 4
{
my_id=instance_create(x+lengthdir_x(16,dir),y+lengthdir_y(16,dir),blood_splat)
my_id.direction=dir
my_id.speed=1
dir+=90
}
}
if life>0 life-=1 else
{
sound_play(shortshot)
instance_destroy()
dir=my_dir
my_id=instance_create(x,y,blood_splat)
my_id.speed=0
repeat (6)
{
my_id=instance_create(x,y,small_blood)
my_id.direction=dir
my_id.speed=4
dir+=60
}
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
