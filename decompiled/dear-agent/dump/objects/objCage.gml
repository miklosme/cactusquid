// object objCage (index 27)
// sprite: sprCage
// mask: -1
// parent: objBlock
// solid=1 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
on=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
image_index=1
draw_sprite(sprite_index,image_index,x,y)
if on=1 image_index=0 
if on=0 image_index=2
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
