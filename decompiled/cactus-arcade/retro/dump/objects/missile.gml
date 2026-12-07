// object missile (index 11)
// sprite: sprite13
// mask: -1
// parent: -100
// solid=0 visible=1 depth=2 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
action_set_motion(200+random(120), 3+random(2), /*relative=*/0);
// --- code action ---
back=0
if instance_number(missile)>64 instance_destroy()
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if !instance_exists(player) {instance_destroy() exit}
if point_distance(x,y,player.x,player.y)>400 back=1
if back=1 motion_add(point_direction(x,y,player.x,player.y),0.2) else motion_add(90,0.2)
if speed>6 speed=6
// --- end code ---

// ===== EVENT: collision with player (type=4, subtype=14) =====
// --- code action ---
if back=1 {if gameplay.bounce=0 instance_destroy() else {x=xprevious y=yprevious move_bounce_all(1) speed+=speed*2}}
// --- end code ---

// ===== EVENT: collision with enemies (type=4, subtype=10) =====
// --- code action ---
if other.object_index=upgrade nothing=1 else {instance_create(x,y,unconnected_line) instance_destroy()}
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
if !instance_exists(player) {instance_destroy() exit}
draw_set_color(c_white)
if floor(random(2))=1 draw_set_color(c_white) else draw_set_color(c_gray)
draw_line(x,y,player.x,player.y)
draw_sprite(sprite_index,image_index,x,y)
// --- end code ---
