// object objWind (index 5)
// sprite: sprWindTexture
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
x=objCamera.x
y=objCamera.y
draw_set_color(merge_color(c_dkgray,c_black,random(1)))
d3d_transform_set_identity()
d3d_transform_add_rotation_x(image_angle)
d3d_transform_add_rotation_y(image_angle*1.5)
d3d_transform_add_rotation_z(image_angle*0.5)
d3d_transform_add_translation(x,y,8)
d3d_draw_cylinder(-8,-8,-8,8,8,8,sprite_get_texture(sprite_index,image_index),1,3,1,12)
d3d_transform_set_identity()
image_angle+=11.76
draw_set_color(c_white)
// --- end code ---
