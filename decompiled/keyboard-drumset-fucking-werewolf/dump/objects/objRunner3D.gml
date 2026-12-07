// object objRunner3D (index 85)
// sprite: -1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
sprite_index=choose(sprGhost1,sprGhost2,sprGhost3)
image_index=random(360)
dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if point_distance(x,y,objWerewolf3D.x,objWerewolf3D.y)<192 {
motion_add(point_direction(objWerewolf3D.x,objWerewolf3D.y,x,y),0.25)
if speed>4 speed=4
friction=0
} else friction=0.25
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
tex=sprite_get_texture(sprite_index,image_index)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(point_direction(x,y,objWerewolf3D.x,objWerewolf3D.y))
d3d_transform_add_translation(x,y,5+lengthdir_y(1,dir))
d3d_draw_wall(0,-12,18,0,12,-4,tex,1,1)
dir+=5
d3d_transform_set_identity()
// --- end code ---
