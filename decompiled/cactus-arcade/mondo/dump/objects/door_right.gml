// object door_right (index 36)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_angle=90
image_yscale=2
// --- end code ---

// ===== EVENT: collision with player_obj (type=4, subtype=0) =====
// --- code action ---
if other.dist1>0 other.dist1-=10 else {global.my_room+=1 room=preachroom}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_ltgray)
d3d_draw_block(x-2,y-20,0,x-0.2,y-12,14,-1,1,1)
// --- end code ---
