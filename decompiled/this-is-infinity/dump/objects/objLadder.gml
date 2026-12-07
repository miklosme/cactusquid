// object objLadder (index 18)
// sprite: sprVertWall
// mask: -1
// parent: -100
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_yscale=0.5
image_xscale=2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if global.level=4 and objCamera.over=0 {
d3d_draw_wall(x,y,0,x,y+8,1600,sprite_get_texture(sprLadder,0),1,1600/8)
solid=1
} else solid=0
d3d_set_fog(0,0,0,0)
d3d_draw_ellipsoid(x-300,y-300,1500,x+300,y+300,2100,-1,1,1,16)
draw_set_alpha(1)
d3d_set_fog(true,c_black,0,500)
// --- end code ---
