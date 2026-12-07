// object objBlock (index 1)
// sprite: sprBlock
// mask: sprBlock
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
angle=-15+random(30)
my_x=0
my_y=0
image_index=x*(1/32)
image_speed=0.15
blocky=y
sprite_index=choose(sprIceblock01,sprIceblock02)
image_xscale=2
image_yscale=2
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if y>room_height+64 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x+my_x+16,blocky+my_y+12,image_xscale,image_yscale,angle,image_blend,image_alpha)
my_x+=0.2-random(0.4)
my_y+=0.2-random(0.4)
if round(random(30))=2 my_x=0
if round(random(30))=2 my_y=0
// --- end code ---
