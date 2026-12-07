// object objHouse3D (index 83)
// sprite: sprHouseMask
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
height=40+random(60)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_draw_block(x,y,0,x+16,y+16,height,sprite_get_texture(sprHouse3D,0),3,height/10)
// --- end code ---
