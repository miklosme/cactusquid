// object objVertWall (index 13)
// sprite: sprVertWall
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
index=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_draw_wall(x,y,0,x,y+16,14,sprite_get_texture(sprWallTexture,index),1,1)
index+=0.5
if index>31 index=0
// --- end code ---
