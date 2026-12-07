// object objBody (index 82)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
tex=sprite_get_texture(sprCorpse,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(point_direction(x,y,objWerewolf3D.x,objWerewolf3D.y))
d3d_transform_add_translation(x,y,4)
d3d_draw_wall(0,-12,18,0,12,-4,tex,1,1)
d3d_transform_set_identity()
// --- end code ---
