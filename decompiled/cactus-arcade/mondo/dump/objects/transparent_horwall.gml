// object transparent_horwall (index 11)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=1 visible=1 depth=-1 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(0.15)
if player.y<y d3d_draw_wall(x,y,0,x+32,y,16,-1,1,1) else d3d_draw_wall(x+32,y,0,x,y,16,-1,1,1)
draw_set_alpha(1)
// --- end code ---
