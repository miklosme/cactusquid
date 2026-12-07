// object objCone (index 17)
// sprite: sprMask
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=2
image_yscale=2
global.rotation=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_black)
d3d_transform_set_identity()
d3d_transform_add_rotation_x(image_angle)
d3d_transform_add_rotation_z(image_angle*1.1)
d3d_transform_add_translation(x,y,4)
d3d_draw_cone(-4,-4,-4,4,4,4,-1,1,1,1,8)
d3d_transform_set_identity()
draw_set_color(c_white)
image_angle+=2
// --- end code ---
