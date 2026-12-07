// object gf2_m (index 25)
// sprite: sprite33
// mask: -1
// parent: -100
// solid=0 visible=1 depth=-100 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
alarm[0]=15
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
sleep(2000)
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
