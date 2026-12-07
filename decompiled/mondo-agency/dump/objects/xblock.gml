// object xblock (index 29)
// sprite: floorspr
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
z=0
start_x=x
z2=0
z1=-2
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
my_dir=y+16-player.y
x=start_x+lengthdir_y(40,my_dir)
draw_set_color(image_blend)
d3d_draw_block(x,y,-2,x+image_xscale*32,y+image_yscale*32,0,-1,1,1)
draw_set_alpha(0.2)
d3d_draw_block(start_x-(x-start_x),y,-1.8,start_x-(x-start_x)+image_xscale*32,y+image_yscale*32,-0.2,-1,1,1)
draw_set_alpha(1)
// --- end code ---
