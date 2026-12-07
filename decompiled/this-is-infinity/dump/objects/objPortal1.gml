// object objPortal1 (index 8)
// sprite: sprPickUp
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
d3d_transform_add_rotation_x(image_angle*12)
d3d_transform_add_rotation_y(image_angle*11)
d3d_transform_add_rotation_z(image_angle*13)
d3d_transform_add_translation(x,y,8)
d3d_draw_ellipsoid(-5,-5,-5,5,5,5,sprite_get_texture(sprite_index,image_index),2,2,12)
d3d_transform_set_identity()
image_angle+=0.2
// --- end code ---
