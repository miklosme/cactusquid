// object objFader (index 17)
// sprite: sprFade
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-101010 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_index=11
image_speed=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_tiled(sprite_index,image_index,0,0)
if image_index>0 image_index-=0.5 else instance_destroy()
// --- end code ---
