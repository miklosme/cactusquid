// object objSkeleton3D (index 86)
// sprite: -1
// mask: sprMask
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=sprSkeletonPieces
image_speed=0
image_xscale=4
image_yscale=4
// --- end code ---

// ===== EVENT: collision with objWerewolf3D (type=4, subtype=81) =====
// --- code action ---
instance_destroy()
global.parts+=1
other.taken[image_index]=1
sound_play(sndSkeleton)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
tex=sprite_get_texture(sprSkeletonPieces,image_index)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(point_direction(x,y,objWerewolf3D.x,objWerewolf3D.y))
d3d_transform_add_translation(x,y,7)
d3d_draw_wall(0,-7,12,0,7,-4,tex,1,1)
d3d_transform_set_identity()
// --- end code ---
