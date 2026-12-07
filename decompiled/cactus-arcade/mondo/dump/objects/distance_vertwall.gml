// object distance_vertwall (index 60)
// sprite: sprite2
// mask: -1
// parent: pvertwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_x=x
on=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if on=0 exit
if player.x<my_x+64 x=my_x-14+(player.x-my_x) else x=my_x+50
if x<160 on=0
if player.x>x  d3d_draw_wall(x,y,0,x,y+32,16,-1,1,1) else d3d_draw_wall(x,y+32,0,x,y,16,-1,1,1)
// --- end code ---
