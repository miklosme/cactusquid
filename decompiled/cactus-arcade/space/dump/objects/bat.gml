// object bat (index 29)
// sprite: sprite21
// mask: -1
// parent: enemy
// solid=0 visible=1 depth=0 persistent=0

// ===== EVENT: create (type=0, subtype=0) =====
// --- code action ---
if x>320 dir=1 else dir=0
if dir=1 hspeed=-8
if dir=0 hspeed=8
move_snap(8,8)
image_xscale=8
image_yscale=8
// --- end code ---

// ===== EVENT: collision with bullet (type=4, subtype=1) =====
// --- code action ---
with other {instance_destroy() instance_create(x,y,explosion)}
instance_destroy() instance_create(x,y,explosion)
// --- end code ---

// ===== EVENT: other outside_room (type=7, subtype=0) =====
// --- code action ---
if dir=1 and x<0 instance_destroy()
if dir=0 and x>room_width instance_destroy()
// --- end code ---

// ===== EVENT: draw (type=8, subtype=0) =====
// --- code action ---
draw_snap()
// --- end code ---
