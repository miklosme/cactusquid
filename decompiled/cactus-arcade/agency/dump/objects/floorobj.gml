// object floorobj (index 7)
// sprite: floorspr
// mask: -1
// parent: heightchanger
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
depth=abs(z2)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if player.z<z2-1 and player.z>z1-10 {if !place_meeting(x,y,player) solid=1} else solid=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(image_blend)
d3d_draw_block(x,y,z2-2,x+image_xscale*32,y+image_yscale*32,z2,-1,1,1)
// --- end code ---
