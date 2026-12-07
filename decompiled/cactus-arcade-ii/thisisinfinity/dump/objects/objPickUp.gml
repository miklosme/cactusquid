// object objPickUp (index 7)
// sprite: sprPickUp
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
on=1
//global.
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_transform_set_identity()
d3d_transform_add_rotation_x(image_angle*12)
d3d_transform_add_rotation_y(image_angle*11)
d3d_transform_add_rotation_z(image_angle*13)
d3d_transform_add_translation(x,y+lengthdir_x(y-objCamera.y,image_angle)*on,8+lengthdir_y(y-objCamera.y,image_angle)*on)
d3d_draw_ellipsoid(-3,-3,-3,3,3,3,sprite_get_texture(sprite_index,image_index),2,2,12)
d3d_transform_set_identity()
image_angle+=1

if round(random(30))=2 {
d3d_draw_ellipsoid(x-3,y-3,8-3,x+3,y+3,8+3,sprite_get_texture(sprite_index,image_index),2,2,12)
}
// --- end code ---
