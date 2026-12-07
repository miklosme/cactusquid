// object grenade (index 144)
// sprite: sprite191
// mask: -1
// parent: player_shot
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
friction=0.05
splinters=8
sspeed=3
stype=pinkshot
alarm[0]=60
image_index=random(6)
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
level2.sh1=1
dir=0
repeat (splinters)
{
my_id=instance_create(x,y,stype)
my_id.direction=dir
my_id.speed=sspeed
dir+=360/splinters
}
repeat (4) {my_id=instance_create(x-16+random(32),y-12+random(24),explosion_fade) my_id.direction=point_direction(x,y,my_id.x,my_id.y) my_id.gravity=0.1 my_id.gravity_direction=90 my_id.speed=random(4)}
repeat (6)
{
my_id=instance_create(x,y,spark)
my_id.direction=random(360)
my_id.speed=8+random(6)
}
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_speed=speed*0.1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
