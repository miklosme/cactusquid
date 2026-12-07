// object growshot (index 146)
// sprite: growbig
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=4
image_yscale=4
image_speed=0.5
image_index=1
my_dir=0
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if point_distance(x,y,320,240)>640 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_blend=make_color_hsv(h,random(255),255)
draw_sprite_snap()
image_blend=c_white
sprite_index=growsmall
draw_sprite_snap()
sprite_index=growbig
if image_speed>0 exit 
image_index=14+lengthdir_x(2,my_dir)
my_dir+=20
// --- end code ---
