// object soul (index 14)
// sprite: sprite14
// mask: -1
// parent: objective
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if image_index<9 image_index+=0.5 
direction=point_direction(x,y,collector.x,collector.y)
if speed<10 speed+=0.15
if point_distance(x,y,collector.x,collector.y)<10 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_outline(sprite_index,image_index,x,y)
// --- end code ---
