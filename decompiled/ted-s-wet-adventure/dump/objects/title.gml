// object title (index 3)
// sprite: sprite4
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
repeat 5+random(10)
{
instance_create(random(room_width),random(room_height),grass)
}
image_angle=-20+random(40)
image_xscale=1+random(0.4)
image_yscale=1+random(0.4)
sound_loop(sound0)
sound_loop(sound1)
my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_xscale=1.75+lengthdir_x(0.5,my_dir)
image_yscale=1.75+lengthdir_x(0.5,my_dir)
my_dir+=3
// --- end code ---

// ===== EVENT: keypress enter (type=9, subtype=13) =====
// --- code action ---
room_goto_next()
// --- end code ---
