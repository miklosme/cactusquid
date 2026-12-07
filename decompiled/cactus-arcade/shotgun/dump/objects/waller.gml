// object waller (index 31)
// sprite: sprWaller
// mask: mskWaller
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
image_speed=0.25
hspeed=-1
image_blend=c64_orange
// --- end code ---

// ===== EVENT: step (type=3, subtype=0) =====
// --- code action ---
if instance_exists(screen_clear) {image_speed=0 speed=0 exit}
if place_free(x+lengthdir_x(1,direction+90),y+lengthdir_y(1,direction+90)) direction+=90
if !place_free(x+lengthdir_x(1,direction),y+lengthdir_y(1,direction)) direction-=90
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=5) =====
// --- code action ---
my_id=instance_create(other.x,other.y,hit)
my_id.image_blend=c64_orange
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_sprite_snap()
// --- end code ---
