// object grenade (index 64)
// sprite: grenade_spr
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=65
image_speed=0
friction=0.15
sound_player.pgrenade=1
// --- end code ---

// ===== EVENT: destroy (type=1, subtype=0) =====
// --- code action ---
dir=0
repeat (12)
{
my_id=instance_create(x,y,grenade_shot)
my_id.direction=dir
my_id.speed=2
dir+=360/12
}
instance_create(x,y,smallest_explosion)
sound_player.pexpl=1
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
speed=0
image_speed=0.5
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
instance_destroy()
// --- end code ---
