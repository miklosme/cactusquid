// object throwing_star (index 5)
// sprite: sprite11
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
speed=6
image_speed=0.2
hit=0
alarm[0]=15
sound_play(beep1)
alarm[1]=100
// --- end code ---

// ===== EVENT: alarm[1] (type=2, subtype=1) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
hit=1
// --- end code ---

// ===== EVENT: collision with block (type=4, subtype=3) =====
// --- code action ---
hit=1
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if hit=1 instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(player) exit
if hit=1 direction=point_direction(x,y,player.x,player.y+10)
draw_set_color(c_white)
draw_line(x,y,player.x,player.y+10)
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
