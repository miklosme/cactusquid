// object objSpiral (index 14)
// sprite: sprSpiralTexture
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.05
global.wind=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if round(random(12))=3 image_index=random(32)
d3d_set_fog(0,0,0,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(image_angle)
d3d_transform_add_translation(x,y,0)
d3d_draw_wall(0,-6,0,0,6,32+point_distance(x,y,objCamera.x,objCamera.y),sprite_get_texture(sprSpiralTexture,image_index),1,8)
d3d_transform_set_identity()
image_angle+=13.23
d3d_set_fog(1,c_black,0,500)
// --- end code ---
