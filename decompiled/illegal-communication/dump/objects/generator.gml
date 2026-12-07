// object generator (index 39)
// sprite: sprite23
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if global.colors=0 image_blend=global.color else image_blend=c_red
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
sound_play(die)
sound_play(die2)
dir=0 
repeat (12)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=4
my_bullet.direction=dir
dir+=30
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
dir=5 
repeat (18)
{
my_bullet=instance_create(x,y,bullet)
my_bullet.speed=6
my_bullet.direction=dir
dir+=20
my_bullet.gravity=0.2
my_bullet.gravity_direction=270
}
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
// --- end code ---

// ===== EVENT: collision with ball (type=4, subtype=40) =====
action_kill_object();
action_sound(generblow, false);
