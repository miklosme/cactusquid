// object horslidedoor (index 24)
// sprite: sprite1
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
height=0
image_yscale=3
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if place_meeting(x,y+4,player) or place_meeting(x,y-4,player) {if height=0 sound_play(opendoor) if height<13 height+=1} else {if height=13 sound_play(closedoor) if height>0 height-=1}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_color(c_ltgray)
if player.y<y d3d_draw_wall(x,y,height,x+32,y,16,-1,1,1) else d3d_draw_wall(x+32,y,height,x,y,16,-1,1,1)
// --- end code ---
