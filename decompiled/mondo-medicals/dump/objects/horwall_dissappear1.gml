// object horwall_dissappear1 (index 14)
// sprite: sprite5
// mask: -1
// parent: phorwall
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
type=1
locked=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if type=global.type or locked=1 solid=1 else {solid=0 exit}
if player.y<y d3d_draw_wall(x,y,0,x+32,y,16,-1,1,1) else d3d_draw_wall(x+32,y,0,x,y,16,-1,1,1)
// --- end code ---
