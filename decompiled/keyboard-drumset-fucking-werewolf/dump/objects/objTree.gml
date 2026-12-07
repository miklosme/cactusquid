// object objTree (index 26)
// sprite: sprTree
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_y=-(100+y)*2
image_yscale=4
image_xscale=1
depth=1000-y

image_speed=0
image_index=random(1000)
dir=random(360)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y+my_y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if my_y<0 my_y+=24 else {image_xscale=2 image_yscale=3}
if my_y>0 {my_y=0}
if my_y=0 {image_angle=lengthdir_x(8,dir) dir+=3}
// --- end code ---
