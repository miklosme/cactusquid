// object objGoal (index 10)
// sprite: sprGoal
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=3
image_yscale=3
global.zoom=1
objCamera.zoom=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
d3d_transform_add_rotation_y(90)
d3d_transform_add_translation(x,y,8)
d3d_draw_cylinder(-8,-8,-8,8,8,8,sprite_get_texture(sprite_index,image_index),1,1,1,12)
d3d_transform_set_identity()
// --- end code ---
