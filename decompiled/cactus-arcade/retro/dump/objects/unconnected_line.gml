// object unconnected_line (index 12)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=3 persistent=0

// ===== EVENT: collision with player (type=4, subtype=14) =====
action_kill_object();

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(player) {instance_destroy() exit}
direction=point_direction(x,y,player.x,player.y)
speed=8
if floor(random(2))=1 draw_set_color(c_white) else draw_set_color(c_gray)
draw_line(x,y,player.x,player.y)
// --- end code ---
