// object objWall (index 16)
// sprite: sprRoad
// mask: -1
// parent: -100
// solid=0 visible=1 depth=1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
dir=x*3
dist=point_distance(x,y,room_width/2,room_height/2)
adddir=1-random(2)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
d3d_set_fog(0,0,0,0)
d3d_transform_set_identity()
d3d_transform_add_rotation_z(dir)
d3d_transform_add_translation(room_width/2+lengthdir_x(dist,dir),room_height/2+lengthdir_y(dist,dir),8)
d3d_draw_wall(0,-8,-8,0,8,8,-1,1,1)
d3d_transform_set_identity()
d3d_set_fog(true,c_black,0,500)
dir+=adddir
// --- end code ---
