// object vector_point (index 11)
// sprite: sprite2
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: mouse right_button (type=6, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y)
if instance_exists(target) draw_line(x,y,target.x,target.y)
// --- end code ---
