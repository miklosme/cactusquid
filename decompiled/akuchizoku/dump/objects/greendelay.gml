// object greendelay (index 141)
// sprite: sprite187
// mask: -1
// parent: enemy_shot
// solid=0 visible=1 depth=-11 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.5
image_xscale=4
image_yscale=4
friction=0.05
alarm[0]=60
// --- end code ---

// ===== EVENT: alarm[0] (type=2, subtype=0) =====
// --- code action ---
friction=0
if instance_exists(player_obj) direction=point_direction(x,y,player_obj.x,player_obj.y)-2+random(4) else direction=point_direction(x,y,-100,200)
speed=12
sound_play(spaceshort)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
