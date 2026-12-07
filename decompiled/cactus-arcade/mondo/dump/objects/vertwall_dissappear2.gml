// object vertwall_dissappear2 (index 17)
// sprite: sprite6
// mask: -1
// parent: pvertwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
type=2
locked=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if type=global.type or locked=1 solid=1 else {solid=0 exit}
if player.x>x  d3d_draw_wall(x,y,0,x,y+32,16,-1,1,1) else d3d_draw_wall(x,y+32,0,x,y,16,-1,1,1)
// --- end code ---
