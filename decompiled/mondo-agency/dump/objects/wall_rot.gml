// object wall_rot (index 25)
// sprite: spr_wall_hor
// mask: -1
// parent: -100
// solid=1 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=x
image_yscale=8
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
//d3d_transform_add_rotation_z(point_direction(x+16,y,player.x,player.y)+90)
d3d_transform_add_rotation_z(my_dir)
d3d_transform_add_translation(x+16,y,0)
draw_set_color(make_color_hsv(0,0,25+random(5)))
d3d_draw_wall(-16,0,0,+16,0,400,-1,1,1)
d3d_transform_set_identity()
my_dir+=5
// --- end code ---
