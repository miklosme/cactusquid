// object objGhost (index 72)
// sprite: sprGhost1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir=random(360)
image_speed=0.15
image_xscale=2
image_yscale=2
depth=100-(y+48*image_yscale)
y+=40
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y+lengthdir_x(6,dir),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
dir+=4
image_alpha=0.85+lengthdir_y(0.15,dir*3)
// --- end code ---
