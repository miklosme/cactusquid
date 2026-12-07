// object bg_piece (index 27)
// sprite: sprite29
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=1+round(random(5))
image_yscale=1+round(random(5))
image_speed=0.15+random(0.05)
image_index=floor(random(13))
hspeed=-2-random(4)
depth=12+hspeed
my_dir=random(360)
scale=image_yscale
dirspeed=1+random(3)
image_alpha=1
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_yscale=round((1+scale*0.75+lengthdir_x(scale*0.25,my_dir))*4)/4
my_dir+=dirspeed
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if x<-100 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
