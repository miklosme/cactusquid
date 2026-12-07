// object arrow (index 33)
// sprite: sprite14
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
d3d_transform_add_rotation_z(image_angle)
d3d_transform_add_translation(x,y,0)
d3d_set_culling(0)
d3d_draw_floor(-8,-8,1,8,8,1,sprite_get_texture(sprite_index,image_index),1,1)
d3d_set_culling(1)
d3d_transform_set_identity()
// --- end code ---
