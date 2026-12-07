// object player (index 2)
// sprite: sprPlayer
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=4
color=1
reload=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if reload>0 reload-=1
// --- end code ---

// ===== EVENT: collision with ebullet (type=4, subtype=5) =====
// --- code action ---
instance_destroy()
instance_create(x,y,hit)
sound_play(explode1)
// --- end code ---

// ===== EVENT: collision with part (type=4, subtype=0) =====
// --- code action ---
instance_destroy()
instance_create(x,y,hit)
sound_play(explode2)
// --- end code ---

// ===== EVENT: keyboard Z (type=5, subtype=90) =====
// --- code action ---
if reload>0 exit
my_id=instance_create(x,y-16,bullet)
my_id.image_blend=c64_red
my_id.vspeed=-16
reload=3
sound_play(shoot2)
// --- end code ---

// ===== EVENT: keyboard down (type=5, subtype=40) =====
// --- code action ---
if y<410 y+=6
// --- end code ---

// ===== EVENT: keyboard right (type=5, subtype=39) =====
// --- code action ---
if x<608 x+=6
// --- end code ---

// ===== EVENT: keyboard up (type=5, subtype=38) =====
// --- code action ---
if y>32 y-=6
// --- end code ---

// ===== EVENT: keyboard left (type=5, subtype=37) =====
// --- code action ---
if x>32 x-=6
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_index=0
image_blend=c64_aqua
draw_snap()
image_index=1
image_blend=c64_red
draw_snap()
// --- end code ---
