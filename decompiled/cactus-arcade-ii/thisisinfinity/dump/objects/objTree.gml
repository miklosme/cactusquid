// object objTree (index 3)
// sprite: sprTree
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
direction=random(360)
z=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_angle=lengthdir_x(5,direction)
direction+=3
dist=(-30+point_distance(x,y,objCamera.x,objCamera.y)*4)
if dist<0 dist=0
if dist>255 dist=255
image_blend=make_color_hsv(random(255),random(255),255-dist)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_camera(sprite_index,image_index,x,y,z+8,0.4,0.4,0)
// --- end code ---
