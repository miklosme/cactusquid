// object objWolfCutscene (index 54)
// sprite: sprBlackwerewolf
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
y=560
image_xscale=3
image_yscale=3
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x,y,image_xscale,image_yscale,image_angle,image_blend,image_alpha)
if y<544+52*image_yscale y+=0.125
background_y[0]-=0.110
background_x[0]+=0.25
x-=0.25
// --- end code ---
