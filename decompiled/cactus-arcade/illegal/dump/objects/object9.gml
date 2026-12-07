// object object9 (index 9)
// sprite: sprite5
// mask: -1
// parent: -100
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
my_dir=0
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
image_alpha=0.5+random(0.5)
my_dir+=1
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=0) =====
// --- code action ---
if other.armed=0 {sound_play(pickup) other.armed=1}
visible=0
// --- end code ---

// ===== EVENT: other room_start (type=7, subtype=4) =====
// --- code action ---
if player.armed=1 visible=0 else visible=1
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_set_alpha(1)
draw_set_color(c_black)
draw_circle(x,y+lengthdir_y(1,my_dir),16,0)
draw_set_alpha(0.5+random(0.5))
if global.colors=0 draw_set_color(global.color) else draw_set_color(c_lime)
draw_circle(x,y+lengthdir_y(1,my_dir),16,1)
draw_circle(x+lengthdir_x(10,direction),y+lengthdir_y(10,direction)+lengthdir_y(1,my_dir),3,1)
draw_set_alpha(1)
// --- end code ---
