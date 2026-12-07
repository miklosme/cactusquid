// object door_top (index 61)
// sprite: sprite25
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: collision with player_obj (type=4, subtype=0) =====
// --- code action ---
if other.dist1>0 other.dist1-=10 else {if global.my_room<8 {global.my_room+=1 room=preachroom} else {global.my_room+=1 room=lastroom}}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_ltgray)
d3d_draw_block(x+12,y+0.3,0,x+20,y+2,14,-1,1,1)
// --- end code ---
