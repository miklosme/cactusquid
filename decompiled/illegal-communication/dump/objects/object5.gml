// object object5 (index 5)
// sprite: sprite4
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
direction=round(random(1))*180
speed=0.25
image_speed=0.2
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=0 
repeat (6)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=2
my_bullet.direction=dir
dir+=60
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_free(x+hspeed*8,y+sprite_height+3) and place_free(x+hspeed*16,y+sprite_height+3) hspeed=-hspeed
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=2) =====
with (other) action_kill_object();
action_kill_object();

// ===== EVENT: collision with wall (type=4, subtype=1) =====
action_reverse_xdir();
