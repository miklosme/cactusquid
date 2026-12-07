// object horwall (index 1)
// sprite: sprite1
// mask: -1
// parent: phorwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if player.y<y d3d_draw_wall(x,y,0,x+32,y,16,-1,1,1) else d3d_draw_wall(x+32,y,0,x,y,16,-1,1,1)
// --- end code ---
