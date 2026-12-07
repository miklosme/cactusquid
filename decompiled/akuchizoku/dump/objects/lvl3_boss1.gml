// object lvl3_boss1 (index 162)
// sprite: skl1
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
i=0
y=240
x=900
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
global.master=id
global.check=0

my_dir+=4
y+=lengthdir_x(1,my_dir)
if x>400 {x-=2 energie=30 exit}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
// --- end code ---
