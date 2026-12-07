// object limbs (index 12)
// sprite: sprite12
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
friction=0.2
image_speed=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---

// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
motion_add(point_direction(other.x,other.y+4,x,y),0.4)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_outline(sprite_index,image_index,x,y)
// --- end code ---
