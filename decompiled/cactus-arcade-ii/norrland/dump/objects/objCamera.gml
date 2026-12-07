// object objCamera (index 53)
// sprite: sprBlockSmall
// mask: -1
// parent: -100
// solid=0 visible=0 depth=0 persistent=0

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
target_x=objPlayer.x+objPlayer.image_xscale*10
direction=point_direction(x,y,objPlayer.x+objPlayer.image_xscale*70+keyboard_check(ord('Z'))*128*sign(objPlayer.image_xscale),y)
speed=point_distance(x,y,objPlayer.x+objPlayer.image_xscale*70+keyboard_check(ord('Z'))*128*sign(objPlayer.image_xscale),y)*0.1
// --- end code ---
