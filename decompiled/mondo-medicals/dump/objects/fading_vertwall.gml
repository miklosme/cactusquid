// object fading_vertwall (index 44)
// sprite: sprite2
// mask: -1
// parent: pvertwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if point_distance(x,y+16,player.x,player.y)<100
{
if player.x>x d3d_draw_wall(x,y,0,x,y+32,20-point_distance(x,y+16,player.x,player.y)*0.2,-1,1,1) else d3d_draw_wall(x,y+32,0,x,y,20-point_distance(x,y+16,player.x,player.y)*0.2,-1,1,1)
}
// --- end code ---
