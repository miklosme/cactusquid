// object fading_horwall (index 45)
// sprite: sprite1
// mask: -1
// parent: phorwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if point_distance(x+16,y,player.x,player.y)<100
{
if player.y<y d3d_draw_wall(x,y,0,x+32,y,20-point_distance(x+16,y,player.x,player.y)*0.2,-1,1,1) else d3d_draw_wall(x+32,y,0,x,y,20-point_distance(x+16,y,player.x,player.y)*0.2,-1,1,1)
draw_set_alpha(1)
}
// --- end code ---
