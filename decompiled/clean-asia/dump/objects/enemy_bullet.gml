// object enemy_bullet (index 31)
// sprite: sprite25
// mask: -1
// parent: enemy_projectile
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=4
sound_player.pgshot=1
bounce=0
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_blend_mode(bm_add)
draw_my_sprite()
draw_set_blend_mode(bm_normal)
// --- end code ---
