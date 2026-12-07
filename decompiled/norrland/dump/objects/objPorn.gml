// object objPorn (index 115)
// sprite: sprPorn
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,2,x-10,y-8,10,8,0,c_maroon,1)
draw_sprite_ext(sprite_index,2,x,y,10,8,0,c_dkgray,1)
draw_sprite_ext(sprite_index,0,x-4*32,y,4,6,0,c_maroon,1)
draw_sprite_ext(sprite_index,1,x+4*32,y,4,6,0,c_maroon,1)
draw_sprite_ext(sprite_index,0,x-4*32+4,y+6,4,6,0,c_orange,1)
draw_sprite_ext(sprite_index,1,x+4*32+4,y+6,4,6,0,c_orange,1)
// --- end code ---
