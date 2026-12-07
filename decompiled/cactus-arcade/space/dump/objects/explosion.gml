// object explosion (index 3)
// sprite: sprite3
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
x=round(x/8)*8
y=round(y/8)*8
image_xscale=8
image_yscale=8
dir=0
repeat (8)
{
my_i=instance_create(x,y,particle)
my_i.speed=4
my_i.direction=dir
dir+=360/8
}
game_play.explode=1
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
visible=0
instance_destroy()
// --- end code ---
