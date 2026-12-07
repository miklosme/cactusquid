// object board (index 72)
// sprite: sprite102
// mask: -1
// parent: -100
// solid=0 visible=1 depth=70 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
index=1+floor(random(4))
hspeed=-2-random(8)
my_dir=random(360)
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
y+=lengthdir_x(1,my_dir)
my_dir+=hspeed*0.5
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-180 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=merge_color(c_white,background_color,0.2)
draw_sprite_snap()
image_index=index
draw_sprite_snap()
image_index=0
// --- end code ---
