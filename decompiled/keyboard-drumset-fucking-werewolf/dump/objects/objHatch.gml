// object objHatch (index 44)
// sprite: sprHatch
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-1 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0
image_xscale=3
image_yscale=3
alarm[0]=300
reload=0
shake=0
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
image_speed=0.2
alarm[0]=300
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(objBossHead) {exit}
if image_index>=8 and reload=0 {reload=1 instance_create(x,y,objHeart)}
// --- end code ---

// ===== EVENT: other animation_end (type=7, subtype=7) =====
// --- code action ---
image_speed=0
reload=0
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_ext(sprite_index,image_index,x-shake+random(shake*2),y-shake+random(shake*2),image_xscale,image_yscale,image_angle,image_blend,image_alpha)
// --- end code ---
