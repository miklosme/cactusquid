// object objPortal4 (index 19)
// sprite: sprTexture5
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
d3d_transform_add_rotation_z(image_angle)
d3d_transform_add_translation(x,y,0)
d3d_draw_cone(-6,-6,0,6,6,18,sprite_get_texture(sprite_index,image_index),1,1,1,12)
d3d_transform_set_identity()
image_angle+=2
// --- end code ---
