// object enemy_bullet_hor (index 24)
// sprite: sprite34
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_xscale=8
image_yscale=8
move_snap(8,8)
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if x>room_width+32 or x<-32 instance_destroy()
instance_create(x+hspeed,y,particle)
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if hspeed<0 sprite_index=sprite34 else sprite_index=sprite35
draw_snap()
// --- end code ---
