// object enemy_bullet_all_dir (index 27)
// sprite: sprite36
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=12
image_xscale=8
image_yscale=8
image_speed=0.25
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
instance_create(x,y,particle)
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
with other
{
instance_destroy()
game_play.alarm[0]=100
}
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
action_kill_object();

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
